#!/usr/bin/env bash
# Auto-deploy: pull new commits from GitHub, reinstall deps if needed, restart Expo.
# Run every minute by the aura-farmers-deploy systemd timer.
set -euo pipefail
cd "$(dirname "$0")/.."

BRANCH="${BRANCH:-main}"
log() { echo "$(date '+%F %T') $*"; }

git fetch --quiet origin "$BRANCH"
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse "origin/$BRANCH")
[ "$LOCAL" = "$REMOTE" ] && exit 0

log "New version: ${LOCAL:0:7} -> ${REMOTE:0:7}"
CHANGED=$(git diff --name-only "$LOCAL" "$REMOTE")

# Server is a deploy target: always match GitHub exactly.
# (Local package.json edits from installing packages are thrown away here,
#  then re-created by install-deps.sh when needed.)
git reset --hard --quiet "origin/$BRANCH"

if [ ! -d node_modules/expo ] || echo "$CHANGED" | grep -qE '^scripts/packages\.txt$'; then
  log "Packages changed -> installing"
  ./scripts/install-deps.sh
fi

log "Restarting Expo"
systemctl --user restart aura-farmers.service
