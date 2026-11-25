#!/usr/bin/env bash
# Run the project's writing test suites against a byte-for-byte temporary game copy.
set -eu
project="$(cd "$(dirname "$0")/../.." && pwd)"
results="$project/analyse/messungen/repo"
mkdir -p "$results"
staging="$(mktemp -d "$project/analyse/.browserpruefungen.XXXXXX")"
trap 'rm -rf -- "$staging"' EXIT
cp -a -- "$project"/{index.html,assets,css,js,manifest.webmanifest,service-worker.js,scripts} "$staging/"
mkdir -p "$staging/tests"
: > "$results/status.txt"
for script in browser-smoke mobile-smoke test-mobile-runtime; do
  if node "$staging/scripts/$script.mjs" > "$results/$script.log" 2>&1; then
    printf '%s 0\n' "$script" | tee -a "$results/status.txt"
  else
    rc=$?
    printf '%s %s\n' "$script" "$rc" | tee -a "$results/status.txt"
  fi
done
for f in "$staging"/tests/*-results.json; do
  if [[ -f "$f" ]]; then cp -- "$f" "$results/"; fi
done
