#!/bin/sh
# render.sh <svg> <png> [w h]: draws an SVG at 1200 x 630, or w x h, with headless Chrome.
w() { cygpath -w "$(realpath "$1")"; }
touch "$2"
timeout 40 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --no-first-run --disable-extensions --disable-gpu --hide-scrollbars \
  --user-data-dir="$(cygpath -w "$LOCALAPPDATA/Temp/ridges-chrome")" --window-size=${3:-1200},${4:-630} \
  --screenshot="$(w "$2")" "file:///$(cygpath -m "$(realpath "$1")")" >/dev/null 2>&1
