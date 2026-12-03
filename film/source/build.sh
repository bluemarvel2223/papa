#!/bin/sh
# Rebuild "TDS Corruption Tracker · Fig. 1" from scratch: sh build.sh
# Needs the Lemo-Opuscar library (LIB) and ffmpeg 7+ on PATH (this folder's .tools/bin is used when present).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -d "$HERE/.tools/bin" ] && PATH="$HERE/.tools/bin:$PATH"
PY="$LIB/.venv/bin/python"; export HF_HUB_DISABLE_XET=1
cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/music/score.py" || true             # fetch sample libraries before the long render
"$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                         # 1 narration (Kokoro af_heart)
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en         # 2 speech check, line by line
node "$HERE/tools/subs.mjs"                                                     # 3 subtitle timings → subs.json
node core/render/events.mjs "$HERE"                                             # 4 sound events → events.json
"$PY" "$HERE/music/score.py"                                                    # 5 score → music/score.wav
"$PY" "$HERE/mix.py"                                                            # 6 foley + narration + ducked score → out/mix.wav
"$PY" "$HERE/tools/check_mix.py"                                                # 7 narration intelligibility on the mix
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --out "$HERE/out/video.mp4"   # 8 picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/tds-tracker-blueprint.mp4" 24 4   # 9 master, −14 LUFS
"$PY" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
node core/render/readcheck.mjs "$HERE"
node core/render/still.mjs "$HERE" 44.6 --q nosub --prefix po_ --out "$HERE/out/po" && cp "$HERE/out/po/po_44.6.jpg" "$HERE/poster.jpg"
