#!/bin/bash
# Exchange Worlds: one-click launcher for macOS and Linux (D-091).
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install Node 22.18 or newer from https://nodejs.org and run this again."; read -r -p "Press Enter to close"; exit 1
fi
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)'; then
  echo "Node $(node -v) is too old. Install Node 22.18 or newer from https://nodejs.org."; read -r -p "Press Enter to close"; exit 1
fi
[ -d node_modules ] || npm install || { read -r -p "npm install failed. Press Enter to close"; exit 1; }
echo "Starting Exchange Worlds. Close this window to stop it."
npm run play
