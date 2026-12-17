#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p .local
build=$(mktemp -d "$PWD/.local/reader-build.XXXXXXXX")
trap 'rm -rf "$build"' EXIT

# Compile an allowlisted site tree. Neither the Payload app nor its database
# reader participates in the Next build. Both views run this same artifact.
site='src/app/(site)'
app="$build/src/app"
detail="$app/projects/[slug]"
mkdir -p "$build/public" "$build/src/publishing" "$app/health" "$app/projects/tree" \
  "$detail/diagram" "$detail/diagram.png" "$app/valley"
cp package.json tsconfig.json "$build/"
cp deploy/reader/next.config.mjs "$build/"
cp public/*.svg public/*.webp public/InstrumentSans-SemiBold.woff2 public/InstrumentSans-OFL.txt "$build/public/"
cp src/publishing/manifest.ts src/publishing/read.ts "$build/src/publishing/"
echo "export { listProjects, getProject } from './publishing/read'" > "$build/src/projects.ts"
echo "export { listJournalEntries, getJournalEntry } from './publishing/read'" > "$build/src/journal.ts"
cp "$site"/*.tsx "$site"/*.css "$site/icon.svg" "$app/"
mkdir "$app/experience"
cp "$site"/experience/*.tsx "$site"/experience/*.css "$app/experience/"
mkdir -p "$app/about" "$app/journal/[slug]"
cp "$site/about/page.tsx" "$app/about/"
cp "$site"/journal/*.tsx "$site"/journal/*.css "$app/journal/"
cp "$site/journal/[slug]/page.tsx" "$app/journal/[slug]/"
cp "$site"/valley/*.ts "$site"/valley/*.tsx "$site"/valley/*.css "$app/valley/"
cp "$site"/projects/*.tsx "$site"/projects/*.css "$app/projects/"
cp "$site"/projects/tree/*.ts "$site"/projects/tree/*.tsx "$app/projects/tree/"
cp "$site/projects/[slug]/page.tsx" "$detail/"
cp "$site/projects/[slug]/diagram.png/route.ts" "$detail/diagram.png/"
cp deploy/reader/diagram.ts "$detail/diagram/route.ts"
cp deploy/reader/health.ts "$app/health/route.ts"

node_modules/.bin/next build "$build"
artifact="$build/.next/standalone"
# Tracing starts at the repository so dependencies are included. Move the
# nested app to the artifact root beside node_modules for a portable image.
nested="$artifact/.local/${build##*/}"
mv "$nested/server.js" "$nested/.next" "$artifact/"
# Keep the module type for server.js without shipping the editor package list.
echo '{"type":"module"}' > "$artifact/package.json"
rm -rf "$artifact/.local"
cp -R "$build/.next/static" "$artifact/.next/"
mv "$build/public" "$artifact/"
rm -rf .local/reader
mv "$artifact" .local/reader
