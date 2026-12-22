#!/bin/bash
# Links the skill and the mod from this repo into Claude Code and Codex. Safe to run again.
# It never replaces a folder it did not link: it stops and says which one is in the way.
set -euo pipefail
repo="$(cd "$(dirname "$0")" && pwd -P)"

link() { # link <file or folder in the repo> <where it goes>
  if [ -e "$2" ] && [ "$(cd "$2" && pwd -P)" = "$1" ]; then echo "ok      $2"; return; fi
  if [ -e "$2" ] || [ -L "$2" ]; then echo "STOP    $2 already exists. Move it away, then run this again."; exit 1; fi
  mkdir -p "$(dirname "$2")"
  ln -s "$1" "$2"
  echo "linked  $2"
}

link "$repo/skills/decision-brief" "$HOME/.agents/skills/decision-brief"  # Codex
link "$repo/skills/decision-brief" "$HOME/.claude/skills/decision-brief"  # Claude; the same folder on some computers
link "$repo" "$HOME/.claude/local-mods"

if ! command -v claude >/dev/null; then echo "Claude Code not found: the mod was not installed."; exit 0; fi
if claude plugin list 2>/dev/null | grep -q 'one-press@local-mods'; then echo "ok      one-press is installed"; exit 0; fi
claude plugin marketplace add "$HOME/.claude/local-mods"
claude plugin install one-press@local-mods --scope user
