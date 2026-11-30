#!/usr/bin/env bash
# One-time setup on the Linux server: run Expo in the background (survives
# logout + reboot) and auto-deploy new commits from GitHub every minute.
# Usage: ./scripts/install-autodeploy.sh [PORT] [EXPO_TOKEN]
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-8091}"
NODE_BIN="$(dirname "$(command -v node)")"
UNIT_DIR="$HOME/.config/systemd/user"
ENV_PATH="$NODE_BIN:/usr/local/bin:/usr/bin:/bin"

chmod +x "$APP_DIR"/scripts/*.sh

# Expo token: pass as 2nd argument once, or put EXPO_TOKEN=... in ~/.config/aura-farmers/expo.env
mkdir -p "$HOME/.config/aura-farmers"
if [ -n "${2:-}" ]; then
  echo "EXPO_TOKEN=$2" > "$HOME/.config/aura-farmers/expo.env"
  chmod 600 "$HOME/.config/aura-farmers/expo.env"
fi
[ -f "$HOME/.config/aura-farmers/expo.env" ] || echo "WARNING: no Expo token set (~/.config/aura-farmers/expo.env)"
mkdir -p "$UNIT_DIR"

cat > "$UNIT_DIR/aura-farmers.service" <<UNIT
[Unit]
Description=Aura Farmers Expo dev server
After=network-online.target

[Service]
WorkingDirectory=$APP_DIR
Environment=PORT=$PORT
Environment=PATH=$ENV_PATH
# Expo login token (EXPO_TOKEN=...), kept outside the repo
EnvironmentFile=-$HOME/.config/aura-farmers/expo.env
ExecStart=$APP_DIR/scripts/start.sh
Restart=always
RestartSec=5

[Install]
WantedBy=default.target
UNIT

cat > "$UNIT_DIR/aura-farmers-deploy.service" <<UNIT
[Unit]
Description=Aura Farmers auto-deploy (git pull + restart)

[Service]
Type=oneshot
WorkingDirectory=$APP_DIR
Environment=PATH=$ENV_PATH
ExecStart=$APP_DIR/scripts/deploy.sh
UNIT

cat > "$UNIT_DIR/aura-farmers-deploy.timer" <<UNIT
[Unit]
Description=Check GitHub for Aura Farmers updates every minute

[Timer]
OnBootSec=1min
OnUnitActiveSec=1min

[Install]
WantedBy=timers.target
UNIT

systemctl --user daemon-reload
systemctl --user enable aura-farmers.service aura-farmers-deploy.timer
systemctl --user restart aura-farmers.service aura-farmers-deploy.timer

# keep user services running after logout and start them at boot
if [ "$(loginctl show-user "$USER" -p Linger --value 2>/dev/null)" != "yes" ]; then
  sudo loginctl enable-linger "$USER"
fi

IP=$(hostname -I | awk '{print $1}')
echo
echo "Done. Expo runs on port $PORT and auto-deploys from GitHub every minute."
echo "In Expo Go: Enter URL manually -> exp://$IP:$PORT"
echo "Logs:    journalctl --user -u aura-farmers -f"
echo "Deploys: journalctl --user -u aura-farmers-deploy -f"
