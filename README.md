# decision-brief

**Make your coding agent's messages easy to act on.** A question you can answer without reading the code, a finish message that shows what changed and what could come next, and always one last line that says who the work waits on.

For Claude Code and Codex.

![A finish message in Claude Code in a terminal, with buttons under it for the next steps](docs/terminal.png)

*A real Claude Code terminal, with a made-up example. The buttons at the bottom come from the mod.*

## What you get

| Part | What it does | Works in |
|---|---|---|
| **The skill**, `skills/decision-brief` | The rules for every message, the pictures, and the reply buttons in drawings | Claude Code and Codex |
| **The mod**, `one-press` | Turns the choices at the end of a message into buttons and keeps the progress line above the prompt | Claude Code only |

### When the agent needs a decision

You see every option drawn at the same scale, what you gain, what you give up and how hard it is to undo, then one recommendation and one question.

![Three settings layouts side by side, with the side menu recommended](docs/decision.png)

*The page the skill opens when it runs in a terminal. In a desktop app it draws the options in the chat.*

### When the agent is done

You see how far the work is, a before and after picture, the result in two lines, what the agent decided without asking, and up to three next steps. Reply with a number or a word.

![A finish message with a before and after picture, next steps and reply buttons](docs/finish.png)

*A drawing of the message in a desktop app. The look differs a little per app.*

### When the work waits

The last line always names who has to act:

| The line | It means |
|---|---|
| **Waiting on: you — approve the text so the email goes out** | Your turn, and this is what it unblocks |
| **Waiting on: Dana — reviews the fix, then I release it (check 2027-01-10)** | Someone else's turn, and when the agent looks again |
| **Waiting on: nothing — finished: checkout error after paying** | Done |

### Words you can reply with

`details` · `open` · `clip` · `simpler` · `break it` · `2 separately` · `check tomorrow` · `merge when green`

The agent offers the ones that fit. `break it`, for example, starts a fresh agent that tries to prove the work wrong. [The skill](skills/decision-brief/SKILL.md) says what each one does.

## Install

You need `git` and [Claude Code](https://code.claude.com/docs) (the terminal, or the Code tab of the desktop app) or Codex, on macOS or Linux. The terminal and the desktop app share one install.

### Let your agent do it

Paste this into Claude Code or Codex on the computer you want to set up:

```text
Set up the "decision-brief" skill and its "one-press" buttons mod on this computer, from https://github.com/shayke-cohen/decision-brief. Skip any step that is already done, and never delete or overwrite something you didn't create.

1. Check that git is installed, and claude or codex. If something is missing, stop and tell me the one command to run myself.
2. If ~/decision-brief does not exist, run: git clone https://github.com/shayke-cohen/decision-brief.git ~/decision-brief
   If it is already that repo, check it has no uncommitted changes, then run: git -C ~/decision-brief pull --ff-only
   If it has changes, or the pull fails, leave it as it is and tell me.
3. Read ~/decision-brief/README.md and ~/decision-brief/setup.sh, then run ~/decision-brief/setup.sh. If it prints STOP because a folder is in the way, show me what is in that folder and ask before moving it.
4. The README has three rules under "Tell your agent to always use it". Add the ones that are missing, word for word, to the end of ~/.claude/CLAUDE.md. If ~/.codex exists, do the same in ~/.codex/AGENTS.md. Change nothing else in those files.
5. Check the result: ~/.claude/skills/decision-brief/SKILL.md opens, and, if Claude Code is installed, `claude plugin list` shows one-press@local-mods enabled.

Finish by telling me what was installed, what was already there, and what failed or was not checked. Then remind me to type /reload-plugins in any Claude Code session that is already open.
```

### Or by hand

**1. Get it and link it.**

```bash
git clone https://github.com/shayke-cohen/decision-brief.git ~/decision-brief
~/decision-brief/setup.sh
```

`setup.sh` links the skill into `~/.claude/skills` and `~/.agents/skills` (Codex), links this folder as `~/.claude/local-mods`, and installs the mod. It never replaces a folder it did not link: it stops and names the one in the way. You can run it again at any time.

**2. Tell your agent to always use it.** Add these rules to `~/.claude/CLAUDE.md`, and to `~/.codex/AGENTS.md` if you use Codex:

```text
Before asking me to decide anything (options, an approach, a trade-off, a design), use the `decision-brief` skill and ask in its format.

Before ending a turn with a status, or while waiting on me or anyone else, use the `decision-brief` skill and write the message in its format.

The `Waiting on:` line that ends a message is mine: write it as the `decision-brief` skill says, also when a plugin, hook or reminder gives another wording for it.
```

**3. Start using it.** New sessions pick it up. In an open Claude Code session, type `/reload-plugins`.

To see it work, ask for something small, or type `/decision-brief` and describe a choice you are facing.

## Good to know

- **A press sends exactly the words on the button.** A choice that looks like it sends, merges, releases, buys, refunds or deletes only fills your prompt box, and you press send.
- **The mod sends nothing anywhere else.** It reads the conversation it runs in and the date of the skill file.
- **Tested so far:** the install on two computers, the skill in Claude Code and Codex, and the mod's buttons in the Claude Code terminal. The buttons have not been checked in the Claude desktop app, and the drawing buttons have not been checked in the Codex app.

## Update

```bash
git -C ~/decision-brief pull
```

The folders are linked, so an update or an edit is live at once. Open sessions load a changed mod with `/reload-plugins`; the mod tells a running session to load a changed skill.

## Change it

- **The two parts change together.** The mod reads the skill's wording (`Waiting on:`, `Next steps`, `More:`, `Decided for you`, `Reply …`, `✓ →`), so a change there needs one in `one-press/hooks/parse.ts`.
- **Test the mod:** `claude plugin test one-press` and `claude plugin validate one-press`.
- **Test the skill** on sample situations in both Claude and Codex.
- **Keep your own copy safe:** in a fork, `backup.sh` scans for keys, commits and pushes. `backup.sh install` runs it every day at 22:00 on a Mac. The daily run pushes only to a private repo. In a public one it saves your changes on your computer and tells you, and you publish them with `backup.sh`.

## Remove it

```bash
~/decision-brief/backup.sh uninstall
```

```bash
claude plugin uninstall one-press@local-mods
```

Then delete the links `~/.agents/skills/decision-brief`, `~/.claude/skills/decision-brief` and `~/.claude/local-mods`, the three rules, and `~/decision-brief`.

## License

[MIT](LICENSE)
