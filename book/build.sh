#!/usr/bin/env bash
# Builds the ebook from book/chapters/*.md. Needs pandoc; epubcheck is optional.
# Usage: npm run book            -> dist/book/seats-and-rupees.epub
#        PDF=1 npm run book      -> also a PDF (needs xelatex and Noto fonts)
set -euo pipefail
cd "$(dirname "$0")/.."

node --experimental-strip-types --no-warnings book/scripts/atlas.ts
mkdir -p dist/book
out=dist/book/seats-and-rupees

pandoc book/metadata.yaml book/chapters/*.md \
  --toc --split-level=1 --resource-path=book \
  -o "$out.epub"
echo "Built $out.epub"

if command -v epubcheck >/dev/null; then
  epubcheck "$out.epub"
elif [ -n "${EPUBCHECK_JAR:-}" ]; then
  java -jar "$EPUBCHECK_JAR" "$out.epub"
else
  echo "epubcheck not found; skipping validation (stores reject invalid EPUBs)"
fi

if [ -n "${PDF:-}" ]; then
  pandoc book/metadata.yaml book/chapters/*.md --toc \
    --pdf-engine=xelatex -V mainfont="Noto Serif" -V geometry:margin=2cm \
    -o "$out.pdf"
  echo "Built $out.pdf"
fi
