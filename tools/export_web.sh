#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
GODOT_BIN="${GODOT_BIN:-/Applications/Godot.app/Contents/MacOS/Godot}"
mkdir -p build/web/vendor build/web/fonts
sh tools/build_bridge.sh
"$GODOT_BIN" --headless --path . --editor --import --quit
"$GODOT_BIN" --headless --path . --export-release Web build/web/index.html
cp web/vendor/cloud.bundle.js build/web/vendor/cloud.bundle.js
cp web/cloud.css build/web/cloud.css
mkdir -p build/web/review_media
cp assets/cards/event_*.webp build/web/review_media/
cp web/chat.css build/web/chat.css
cp web/tutorial_video.css build/web/tutorial_video.css
mkdir -p build/web/tutorial_media
cp web/tutorial_media/game1.mp4 web/tutorial_media/game2.mp4 build/web/tutorial_media/
cp assets/fonts/GenSenRounded2TW-*.otf build/web/fonts/
cp assets/fonts/GenSen-OFL-1.1.txt build/web/fonts/
if [ -f web/config.js ]; then cp web/config.js build/web/config.js; else cp web/config.example.js build/web/config.js; fi
