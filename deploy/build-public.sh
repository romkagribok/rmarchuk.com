#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p .local
build=$(mktemp -d "$PWD/.local/public.XXXXXXXX")
site='src/app/(site)'
app="$build/src/app"
mkdir -p "$app/projects" "$build/public/projects/booksaver"
cp package.json tsconfig.json "$build/"
cp public/*.svg public/*.webp public/InstrumentSans-SemiBold.woff2 public/InstrumentSans-OFL.txt "$build/public/"
cp docs/projects/booksaver/booksaver-architecture.png "$build/public/projects/booksaver/diagram.png"
cp -R "$site"/*.tsx "$site"/*.css "$site"/icon.svg "$site"/about "$site"/experience "$site"/journal "$site"/valley "$app/"
cp -R "$site"/projects/Project*.tsx "$site"/projects/TrailFox.tsx "$site"/projects/projects.css "$site"/projects/tree "$app/projects/"
cp -R deploy/public/. "$app/"
echo "export default { output: 'export', images: { unoptimized: true } }" > "$build/next.config.mjs"
node_modules/.bin/next build "$build"
mkdir "$build/image"
mv "$build/out" "$build/image/out"
cp Dockerfile deploy/Caddyfile "$build/image/"
echo "Docker build context: $build/image"
