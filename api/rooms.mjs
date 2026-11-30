import {createChatServer} from '../server/chat_server.mjs'
import {hostedRoomAction} from '../server/hosted_rooms.mjs'

const {server} = createChatServer({
  roomAction: hostedRoomAction(process.env.ROOM_DATABASE_URL),
  origin: process.env.ROOM_PUBLIC_ORIGIN,
  supabaseUrl: process.env.SUPABASE_URL,
  publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY
})
const handle = server.listeners('request')[0]
export default function handler(req,res) {
  const url = new URL(req.url,'http://localhost')
  const route = url.searchParams.get('route')
  if (route !== null) {
    url.searchParams.delete('route')
    url.pathname = '/chat-api/' + route
  }
  if (!url.pathname.startsWith('/chat-api/')) { res.writeHead(404); return res.end() }
  req.url = url.pathname + url.search
  return handle(req,res)
}
