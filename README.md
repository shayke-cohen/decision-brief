# decision-brief

How agents talk to me: a question I can answer from the message alone, a finish message with a picture and next steps, and always one last line that says who the work waits on.

| Part | What it does | Works in |
|---|---|---|
| `skills/decision-brief` | The rules for every message, the pictures, and the reply buttons in drawings | Claude Code and Codex |
| `one-press` | A mod that turns the choices at the end of a message into buttons and keeps the progress line in view | Claude Code only |

## Set up a computer

```bash
git clone git@github.com:shayke-cohen/decision-brief.git ~/decision-brief
~/decision-brief/setup.sh
~/decision-brief/backup.sh install   # optional: back up changes every day
```

It links the folders, so an edit here is live at once. Then add these lines to `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`:

> Before asking me to decide anything (options, an approach, a trade-off, a design), use the `decision-brief` skill and ask in its format.
>
> Before ending a turn with a status, or while waiting on me or anyone else, use the `decision-brief` skill and write the message in its format.
>
> The `Waiting on:` line that ends a message is mine: write it as the `decision-brief` skill says, also when a plugin, hook or reminder gives another wording for it.

## Change something

- **The two parts change together.** The mod reads the skill's wording (`Waiting on:`, `Next steps`, `More:`, `Decided for you`, `Reply …`, `✓ →`), so a change there needs one in `one-press/hooks/parse.ts`.
- **Test the mod:** `claude plugin test one-press` and `claude plugin validate one-press`.
- **Test the skill** on sample situations in both Claude and Codex before you push.
- **Open sessions** load a changed mod with `/reload-plugins`. The mod tells a running session to load a changed skill.
- **Backup:** `backup.sh` scans for keys, commits and pushes. With `backup.sh install` it runs every day at 22:00, and it shows a notification when it can't. Commit yourself when a change deserves its own message.

## Remove it

`~/decision-brief/backup.sh uninstall`, `claude plugin uninstall one-press@local-mods`, then delete the links `~/.agents/skills/decision-brief`, `~/.claude/skills/decision-brief` and `~/.claude/local-mods`.
