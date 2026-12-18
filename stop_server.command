#!/bin/bash

PORT="8000"
PIDS="$(lsof -ti tcp:$PORT 2>/dev/null)"

if [ -n "$PIDS" ]; then
  kill $PIDS 2>/dev/null
  echo "PhotoVault server stopped on port $PORT."
else
  echo "PhotoVault server is not running on port $PORT."
fi

sleep 1
