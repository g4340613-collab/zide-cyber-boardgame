#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
release=build/vercel
mkdir -p "$release/data" "$release/public" "$release/api" "$release/server" "$release/shared"
touch "$release/.gdignore"
rsync -a --delete --exclude='.*' --exclude='*.import' build/web/ "$release/public/"
cp data/card_rules.json data/special_rules.json data/room.json "$release/data/"
cp vercel.json "$release/"
cp api/rooms.mjs "$release/api/"
cp server/match.mjs server/chat_core.mjs server/chat_server.mjs server/hosted_rooms.mjs server/supabase-root.crt "$release/server/"
cp shared/chat_text.js "$release/shared/"
node --input-type=module - <<'JS'
import {readFileSync,writeFileSync} from 'node:fs'
const {name,type,dependencies}=JSON.parse(readFileSync('package.json','utf8'))
writeFileSync('build/vercel/package.json',JSON.stringify({name,type,private:true,dependencies},null,2)+'\n')
JS
