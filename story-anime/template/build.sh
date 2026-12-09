#!/bin/sh
# one command: picture (24 fps, CRT pass) + music/voice/foley → film.mp4
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB PATH="/opt/ffbin:$PATH"     # ffmpeg 7+ needed by mux.sh (see README)
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/film.mp4" 24 1
