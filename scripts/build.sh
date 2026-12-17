#!/bin/bash
# Builds the site into public/ and indexes it for search, as CI does.
set -e

cd "$(dirname "$0")/.."

hugo --gc --minify --cleanDestinationDir
npx -y pagefind --site public --glob "recetas/*/index.html" --root-selector "article"

echo "Done. Serve it with ./scripts/run.sh"
