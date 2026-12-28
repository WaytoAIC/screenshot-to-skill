#!/usr/bin/env bash
set -euo pipefail

name=screenshot-to-skill
repo=WaytoAIC/screenshot-to-skill
ref=main
target=codex
dest=
source_dir=

usage() {
  cat <<'HELP'
Usage: bash install.sh [--target codex|openclaw] [--dest SKILLS_DIR]
                       [--repo OWNER/REPO] [--ref BRANCH_OR_TAG] [--local REPO_DIR]
  --target codex       Use $CODEX_HOME/skills or ~/.codex/skills (default)
  --target openclaw    Use ~/.openclaw/skills
  --dest PATH          Override the parent skills directory
  --repo OWNER/REPO    GitHub repository (default WaytoAIC/screenshot-to-skill)
  --ref REF            Git branch or tag (default main)
  --local PATH         Install from a local checkout without network access
Existing installations are left untouched. Use --dest to try another copy.
HELP
}
fail() { printf '%s\n' "$*" >&2; exit 1; }
while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --target|--dest|--repo|--ref|--local)
      [ -n "${2:-}" ] || fail "Missing value for $1"
      case "$1" in
        --target) target=$2 ;;
        --dest) dest=$2 ;;
        --repo) repo=$2 ;;
        --ref) ref=$2 ;;
        --local) source_dir=$2 ;;
      esac
      shift 2 ;;
    *) fail "Unknown argument $1. See --help." ;;
  esac
done

case "$target" in
  codex) root=${CODEX_HOME:-"$HOME/.codex"}/skills ;;
  openclaw) root="$HOME/.openclaw/skills" ;;
  *) fail "Expected --target codex or openclaw" ;;
esac
[[ "$repo" =~ ^[A-Za-z0-9_-][A-Za-z0-9_.-]*/[A-Za-z0-9_-][A-Za-z0-9_.-]*$ ]] || fail "Expected --repo OWNER/REPO"
root=${dest:-"$root"}
mkdir -p -- "$root"
root=$(cd -- "$root" && pwd -P)
out="$root/$name"
if [ -e "$out" ] || [ -L "$out" ]; then
  fail "Already exists, left untouched: $out. Choose another --dest."
fi
stage=$(mktemp -d "$root/.$name.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
if [ -z "$source_dir" ]; then
  command -v git >/dev/null || fail "Install Git or use --local."
  source_dir="$stage/source"
  GIT_TERMINAL_PROMPT=0 git clone --quiet --depth 1 --single-branch --branch "$ref" \
    -- "https://github.com/$repo.git" "$source_dir"
fi

files=(
  SKILL.md LICENSE.md agents/openai.yaml
  references/delivery.md references/principle.md references/testing.md
  examples/order.json examples/order.cjs examples/replay.cjs examples/为什么能复刻.html
  scripts/compare.cjs tests/check.cjs
)
if [ -f "$source_dir/scripts/wayto.py" ]; then
  files+=(scripts/wayto.py)
fi
for file in "${files[@]}"; do
  src="$source_dir/$file"
  [ -f "$src" ] && [ ! -L "$src" ] && [ ! -L "$(dirname "$src")" ] || fail "Missing or linked file: $file"
  mkdir -p "$stage/skill/$(dirname "$file")"
  cp "$src" "$stage/skill/$file"
done
grep -qx 'name: screenshot-to-skill' "$stage/skill/SKILL.md" || fail "Unexpected skill name"
mkdir "$out" || fail "Cannot create $out"
mv "$stage/skill/"* "$out/"
printf 'Installed %s in %s\n' "$name" "$out"
printf 'Start a new session and attach screenshots. Use $screenshot-to-skill to request a rebuild.\n'
