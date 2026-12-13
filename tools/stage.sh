#!/bin/bash
# Copy hashed resources first and the entry point last. Retain earlier hashes for active tabs.
set -eu
dir="${1:-../showcase}"
mkdir -p "$dir/game"
for output in "$dir" "$dir/game"; do
 cp -a dist/assets dist/sound "$output/"
 cp -a dist/*.{wasm,glb,txt,json,js} "$output/"
 if [ "$output" = "$dir" ] && [ -f "$dir/kit/index.html" ]; then
   sed 's/<html lang="en">/<html lang="en" data-kit="1">/' dist/index.html > "$output/index.next"
 else
   cp -a dist/index.html "$output/index.next"
 fi
 mv "$output/index.next" "$output/index.html"
done
