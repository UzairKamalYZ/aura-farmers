#!/usr/bin/env bash
# Installs Expo + the packages listed in scripts/packages.txt.
# package.json / package-lock.json stay local (not pushed to GitHub).
set -euo pipefail
cd "$(dirname "$0")/.."

npm install expo@^58
npx expo install $(grep -v '^\s*$' scripts/packages.txt | tr '\n' ' ')
