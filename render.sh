#!/bin/sh
# render.sh <svg> <png>: draws an SVG at 1200 x 630 with headless Chrome.
w() { cygpath -w "$(realpath "$1")"; }
touch "$2"
timeout 40 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --no-first-run --disable-extensions --disable-gpu --hide-scrollbars \
  --user-data-dir="$(cygpath -w "$LOCALAPPDATA/Temp/ridges-chrome")" --window-size=1200,630 \
  --screenshot="$(w "$2")" "file:///$(cygpath -m "$(realpath "$1")")" >/dev/null 2>&1
