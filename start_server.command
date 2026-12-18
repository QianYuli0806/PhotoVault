#!/bin/bash
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "============================================================"
echo "  PhotoVault EXIF Management System"
echo "  Starting local backend server..."
echo "  Storage Location: $DIR/data/"
echo "============================================================"

SERVER_PID=""
SERVER_LOG="$DIR/data/server.log"

if curl -fsS "http://127.0.0.1:8000/api/status" >/dev/null 2>&1; then
  echo "  Local backend is already running on port 8000."
else
  mkdir -p "$DIR/data" || exit 1
  nohup python3 server.py >"$SERVER_LOG" 2>&1 < /dev/null &
  SERVER_PID=$!

  for attempt in {1..30}; do
    if curl -fsS "http://127.0.0.1:8000/api/status" >/dev/null 2>&1; then
      break
    fi
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      wait "$SERVER_PID"
      STATUS=$?
      tail -n 5 "$SERVER_LOG"
      exit "$STATUS"
    fi
    sleep 0.2
  done
fi

if ! curl -fsS "http://127.0.0.1:8000/api/status" >/dev/null 2>&1; then
  echo "  Backend failed to start. Check: $SERVER_LOG"
  exit 1
fi

open "http://localhost:8000"
