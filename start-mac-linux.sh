#!/usr/bin/env bash
# Natu Vita - start the store on this computer (macOS / Linux)
cd "$(dirname "$0")"
open_url() { (sleep 2; if command -v open >/dev/null; then open "$1"; elif command -v xdg-open >/dev/null; then xdg-open "$1"; fi) & }
if command -v node >/dev/null 2>&1; then
  node server.js --open
elif command -v python3 >/dev/null 2>&1; then
  open_url "http://localhost:8080"; python3 -m http.server 8080 --bind 127.0.0.1
else
  echo "Node.js or Python not found - opening index.html directly."
  if command -v open >/dev/null; then open index.html; else xdg-open index.html; fi
fi
