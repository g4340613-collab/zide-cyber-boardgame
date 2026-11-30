"""Loopback Web + temporary chat server. Keeps the existing startup command."""
import os
import shutil
from pathlib import Path
project = Path(__file__).resolve().parents[1]
node = os.environ.get('NODE_BIN') or shutil.which('node')
if not node:
    bundled = Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
    if bundled.exists(): node = str(bundled)
if not node:
    raise SystemExit('Node.js 20+ is required; set NODE_BIN or install Node.js.')
env = os.environ.copy()
env.setdefault('CHAT_ALLOW_DEV_GUESTS', '1')
env.setdefault('CHAT_HOST', '127.0.0.1')
args = [node]
local_config = project/'server/.env.local'
if local_config.is_file():
    args.append('--env-file=' + str(local_config))
args.append(str(project/'server/chat_server.mjs'))
os.execve(node, args, env)
