#!/bin/sh
# Puts site/ and the latest record on the gh-pages branch, as one commit: npm run publish-site
set -e
cd "$(git rev-parse --show-toplevel)"
version=$(git rev-parse --short HEAD)
work=$(mktemp -d)
trap 'git worktree remove --force "$work" 2>/dev/null || true' EXIT

if git fetch -q origin gh-pages 2>/dev/null; then
  git worktree add -q -B gh-pages "$work" origin/gh-pages
else
  git worktree add -q --orphan -b gh-pages "$work"
fi
find "$work" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R site/. "$work"
mkdir -p "$work/data"
cp data/state.json "$work/data/state.json"
git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then
  echo "Nothing to publish"
else
  git -C "$work" commit -q -m "Publish $version"
  git push -q origin gh-pages
  echo "Published $version"
fi
