import postgres from 'postgres'
import {readFileSync} from 'node:fs'
import {ChatError, ChatRooms} from './chat_core.mjs'

// Each request locks only its room. No room state lives in a warm function instance.
export function hostedRoomAction(connection) {
  const db = postgres(connection, {ssl:{ca:readFileSync(new URL('./supabase-root.crt',import.meta.url)),rejectUnauthorized:true}, prepare:false, max:1, idle_timeout:15, connect_timeout:8})
  return async function roomAction(action, user, selector, value) {
    return db.begin(async sql => {
      const rooms = new ChatRooms()
      if (action === 'create') {
        await sql`select pg_advisory_xact_lock(1129467725)`
        await sql`delete from zide_runtime.rooms where touched_at < now() - interval '2 minutes'`
        await sql`delete from zide_runtime.send_limits where touched_at < now() - interval '1 minute'`
        const [count] = await sql`select count(*) as total, count(*) filter (where owner_id = ${user.id}) as owned from zide_runtime.rooms`
        if (+count.total >= rooms.maxRooms) throw new ChatError(503,'房間已滿，請稍後再試')
        if (+count.owned >= 3) throw new ChatError(429,'每人最多建立三個房間')
        const result = rooms.create(user,value)
        await sql`insert into zide_runtime.rooms (id, code, owner_id, touched_at, state) values (${result.id}, ${result.code}, ${user.id}, now(), ${sql.json(pack(rooms.rooms.get(result.id)))})`
        return result
      }
      const key = action === 'join' ? sql`code = ${selector}` : sql`id = ${selector}`
      const [row] = await sql`select id, state from zide_runtime.rooms where ${key} and touched_at >= now() - interval '2 minutes' for update`
      if (!row) throw new ChatError(404,'找不到房間或房間已關閉')
      const room = row.state
      room.members = new Map(room.members)
      room.dedup = new Map(room.dedup)
      rooms.rooms.set(row.id,room)
      const previousSeen = room.members.get(user.id)?.seen || 0
      const previousRevision = room.revision
      if (action === 'send') {
        await sql`insert into zide_runtime.send_limits (player_id,recent) values (${user.id}, '[]'::jsonb) on conflict do nothing`
        const [limit] = await sql`select recent from zide_runtime.send_limits where player_id = ${user.id} for update`
        rooms.rates.set(user.id,limit.recent)
      }
      const result = action === 'join' ? rooms.join(user,selector) : rooms[action](row.id,user,value)
      if (action === 'send') {
        await sql`update zide_runtime.send_limits set recent = ${sql.json(rooms.rates.get(user.id)||[])}, touched_at = now() where player_id = ${user.id}`
      }
      if (!rooms.rooms.has(row.id)) {
        await sql`delete from zide_runtime.rooms where id = ${row.id}`
      } else if (action !== 'poll' || room.revision !== previousRevision || room.touched - previousSeen >= 4000) {
        await sql`update zide_runtime.rooms set state = ${sql.json(pack(room))}, owner_id = ${room.owner}, touched_at = now() where id = ${row.id}`
      }
      return result
    })
  }
}
function pack(room) {
  return {...room, members:[...room.members], dedup:[...room.dedup]}
}
