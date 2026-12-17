#!/bin/zsh
# Starts only the static portfolio preview. Close the window to stop it.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
node scripts/preview-studies.mjs
