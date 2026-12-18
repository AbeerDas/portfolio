#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url="http://127.0.0.1:3019/"
portfolio_is_ready() {
  curl -fs --max-time 3 "$url" | grep -q 'id="gaze"'
}
if portfolio_is_ready; then
  open "${url}#home"
  exit
fi

# Open only after Next has served the homepage. Keep the server in the
# foreground so closing this terminal or pressing Control-C stops it.
(
  for attempt in {1..30}; do
    sleep 1
    if portfolio_is_ready; then
      open "${url}#home"
      break
    fi
  done
) &
echo "Serving Gaze at ${url}#home. Keep this window open."
WATCHPACK_POLLING=1100 NEXT_TELEMETRY_DISABLED=1 exec npm run dev -- -H 127.0.0.1 -p 3019
