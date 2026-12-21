#!/usr/bin/env bash
set -euo pipefail
build="$(mktemp -d)"
g++ -std=c++17 -O3 -ffp-contract=off tools/foliage.cpp -l:libwebp.so.7 -o "$build/foliage"
"$build/foliage" public/foliage.webp public/heath.webp
