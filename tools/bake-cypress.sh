#!/usr/bin/env bash
set -euo pipefail
build="$(mktemp -d)"
g++ -std=c++17 -O3 tools/cypress.cpp -l:libwebp.so.7 -o "$build/cypress"
"$build/cypress" public/cypress.webp
