#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ ! -f build/portfolio/gaze.html ]]; then
  npm run gaze:pack || exit 1
fi
open "$PWD/build/portfolio/gaze.html"
