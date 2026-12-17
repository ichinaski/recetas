#!/bin/bash
# Serves the built site at http://localhost:1313, reachable from other devices on the same network.
set -e

cd "$(dirname "$0")/../public"
python3 -m http.server 1313 --bind 0.0.0.0
