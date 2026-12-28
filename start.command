#!/bin/bash
# Encryption tools — 启动本地服务并打开浏览器
set -e
cd "$(dirname "$0")"
PORT="${PORT:-8765}"
URL="http://localhost:${PORT}/"
echo "Encryption tools 启动中：${URL}"
( sleep 1 && open "$URL" ) &
exec /usr/bin/python3 -m http.server "$PORT" --bind 127.0.0.1
