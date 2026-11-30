#!/usr/bin/env bash
# Starts the Expo dev server. Used by the aura-farmers systemd service.
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-8091}"
MODE="${MODE:---lan}"   # --lan (same Wi-Fi) or --tunnel (needs Expo login)

[ -d node_modules/expo ] || ./scripts/install-deps.sh
exec npx expo start $MODE --port "$PORT"
