#!/bin/sh
# Builds the site and puts the result on the `main` branch, which GitHub Pages shows on raajfancy.com.
# Only the built files go to `main`; the React code stays on the `react` branch.
# Usage: npm run publish-site            (makes the commit, prints it, publishes nothing)
#        npm run publish-site -- --push  (also publishes)
set -e
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first."; exit 1; }
npm run build
find dist -name .DS_Store -delete
printf '# Raaj Fancy\n\nThis branch holds the built website, shown on https://raajfancy.com\n\nDo not edit it by hand: the React code is on the `react` branch, and `npm run publish-site -- --push` there makes a new version of this one.\n' > dist/README.md
git fetch -q origin main
idx="$(mktemp -d)/index"
GIT_INDEX_FILE="$idx" git --git-dir="$(git rev-parse --absolute-git-dir)" --work-tree=dist add -A -f .
tree=$(GIT_INDEX_FILE="$idx" git write-tree)
new=$(git commit-tree "$tree" -p origin/main -m "Publish the site from react $(git rev-parse --short HEAD)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
git diff --stat origin/main "$new" | tail -15
echo "$new"
if [ "$1" = "--push" ]; then git push origin "$new:refs/heads/main"; fi
