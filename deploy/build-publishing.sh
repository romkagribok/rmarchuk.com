#!/bin/bash
# Run on the admin Mac. Build one ARM64 target at a time on the home server.
set -euo pipefail
cd "$(dirname "$0")/.."
case ${1:-} in editor|reader) target=$1 ;; *) echo 'Supply editor or reader' >&2; exit 1 ;; esac
tag=${2:-$(git rev-parse HEAD)}
[[ "$tag" =~ ^[a-z0-9][a-z0-9.-]+$ ]] || exit 1
# A positive file list keeps local data, credentials and build output out of Docker.
export COPYFILE_DISABLE=1
git ls-files --cached --others --exclude-standard -z -- \
  package.json package-lock.json next.config.mjs tsconfig.json \
  'src/*.ts' 'src/*.tsx' 'src/*.css' 'src/*.js' 'src/*.svg' 'src/migrations/*.json' \
  'public/*.svg' 'public/*.webp' public/InstrumentSans-SemiBold.woff2 public/InstrumentSans-OFL.txt \
  'scripts/*.ts' deploy/public/projects/booksaver.ts \
  docs/projects/booksaver/booksaver-architecture.png deploy/Dockerfile.publishing \
  deploy/editor-entrypoint.sh deploy/build-reader.sh 'deploy/reader/*.ts' 'deploy/reader/*.mjs' \
  ':(exclude,glob)**/.env' ':(exclude,glob)**/.env.*' |
  tar --format ustar --null -T - -czf - |
  ssh homeserver "docker build --target $target -f deploy/Dockerfile.publishing -t portfolio-$target:$tag -"
