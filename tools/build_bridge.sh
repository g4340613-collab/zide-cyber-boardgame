#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
NODE_BIN="${NODE_BIN:-/Users/wei/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node}"
"$NODE_BIN" node_modules/esbuild/bin/esbuild web/cloud.js --bundle --format=iife --outfile=web/vendor/cloud.bundle.js
