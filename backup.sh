#!/bin/bash
# Backs up this repo: scan for keys, commit what changed, push. Does nothing when nothing changed.
#   backup.sh            run it now, and publish when the repo is public
#   backup.sh install    run it every day at 22:00 (macOS; after sleep it runs on wake)
#   backup.sh uninstall  stop that
# The daily run pushes only to a private repo. In a public one it commits here, brings in changes
# from other computers, and tells you what waits for you to publish.
# When it can't back up, it changes nothing on GitHub, shows a notification and says why in the log.
set -uo pipefail
repo="$(cd "$(dirname "$0")" && pwd -P)"
label="com.decision-brief.backup"
plist="$HOME/Library/LaunchAgents/$label.plist"
log="$HOME/Library/Logs/decision-brief-backup.log"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$HOME/.local/bin" GIT_TERMINAL_PROMPT=0

say() { echo "$(date '+%Y-%m-%d %H:%M') $1"; }
notify() { [ -n "${BACKUP_QUIET:-}" ] || osascript -e "display notification \"$1\" with title \"$2\"" >/dev/null 2>&1; }
fail() {
  say "NOT BACKED UP: $1"
  notify "$1" "decision-brief was not backed up"
  exit 1
}
is_private() { # only when GitHub says a stranger can't see it; any other answer counts as public
  local page
  page="$(git config remote.origin.url | sed -E 's#^(ssh://)?git@github.com[:/]#https://github.com/#; s#\.git$##')"
  [ "$(curl -s -o /dev/null -m 20 -w '%{http_code}' "$page")" = 404 ]
}

case "${1:-}" in
install)
  mkdir -p "$(dirname "$plist")" "$(dirname "$log")"
  cat > "$plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$repo/backup.sh</string><string>daily</string></array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>22</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>$log</string>
  <key>StandardErrorPath</key><string>$log</string>
</dict></plist>
PLIST
  launchctl bootout "gui/$(id -u)/$label" 2>/dev/null
  launchctl bootstrap "gui/$(id -u)" "$plist" && echo "Backs up every day at 22:00. Log: $log"
  exit ;;
uninstall)
  launchctl bootout "gui/$(id -u)/$label" 2>/dev/null
  rm -f "$plist"
  echo "The daily backup is off."
  exit ;;
esac

cd "$repo" || fail "the folder is missing"
[ "$(git symbolic-ref --short HEAD 2>/dev/null)" = main ] || fail "the repo is not on its main branch"

git add -A || fail "git could not read the changes"
if ! git diff --cached --quiet; then
  keys='gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{20,}\.|(password|passwd|secret|api[_-]?key|access[_-]?token|bearer)[[:space:]]*[:=][[:space:]]*["'"'"']?[A-Za-z0-9_+/.=-]{16,}'
  # The file names only: the log must not hold the key itself.
  hits="$(git grep --cached -lIiE -e "$keys" -- . ':!backup.sh')"
  if [ -n "$hits" ]; then
    git reset -q
    fail "something that looks like a key is in: $(echo $hits)"
  fi
  files="$(git diff --cached --name-only | xargs -n1 basename | sort -u | head -5 | paste -sd, - | sed 's/,/, /g')"
  git commit -qm "Back up changes: $files" || fail "git could not commit"
fi

git fetch -q origin main || fail "GitHub could not be reached or refused the sign-in"
if [ -n "$(git rev-list HEAD..origin/main)" ] && ! git rebase -q origin/main >/dev/null 2>&1; then
  git rebase --abort 2>/dev/null
  fail "another computer changed the same lines; merge them by hand"
fi
if [ -z "$(git rev-list origin/main..HEAD)" ]; then say "nothing new"; exit 0; fi
if [ "${1:-}" = daily ] && ! is_private; then
  say "saved here, not published: $(git rev-list --count origin/main..HEAD) commit(s). To publish, run $repo/backup.sh"
  notify "Your changes are saved on this computer. Run backup.sh to publish them." "decision-brief is public"
  exit 0
fi
git push -q origin main || fail "GitHub refused the push"
say "backed up $(git log -1 --format='%h %s')"
