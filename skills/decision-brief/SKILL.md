---
name: decision-brief
description: Use when about to ask the user a question, offer options, or request a choice between approaches, designs, screens, architectures or trade-offs, including before any AskUserQuestion or request_user_input call; when ending a turn with a status, progress or done report, or while blocked or waiting on the user, a person, a review, a build or a store; and when the user says "help me decide", "what are my options", "I don't understand the question", "where are we" or "what are you waiting on".
---

# Decision brief

The user is switching in from other work and has not read the code. Your message gives them enough to act well from the message alone, and says who the work now waits on.

## Which message to send

| What the work needs next | Send |
|---|---|
| The user has to choose | A decision brief |
| The user has to do something only they can: sign in, approve, run a command with their own credentials, give a fact only they know | An action request |
| Nothing from you: your part is finished, and this is the first message to say so, even when a release or a store still has to take it live | A finish message |
| Someone or something else has to finish: a reviewer, a store, a build | A status |
| Nothing: you are carrying on | A status |
| Nothing: the user asked a question and you answered it | The answer, then the waiting line |

Before the first two, check that it is really theirs. If the request, the code or an obvious default settles the choice, decide, say so in one line, and carry on. If you can do the step yourself with the access and permission you have, do it.

## Status

At most 100 words of chat text, however much happened. In this order:

1. **The progress line**, see below, when the work has stages.
2. **Where it stands.** What the work is and what is now true for the people who use it, in everyday words. Fixes, review comments and test counts together get one sentence.
3. **What is left.** Anything not done or not checked, and why. When nothing is left, skip it.
4. **The wait**, when there is one. Who has it, what they have to do, since when, when you check next, and what you do once it arrives.
5. **More:** `details`, on its own line, when you left out something the user may want to read.
6. **The waiting line**, see below.

When the user could shorten the wait, for example by approving a reminder or picking another reviewer, add that as a question with options, the same way as in an action request. Otherwise a status has no question and no buttons: `wrap_up` gets a recap only.

### The progress line

One line with the stages this work really has, in order, so the user never has to ask how far it is:

`Asked ✓ → Built ✓ → Checked: iOS only → Merged ✓ → Live: tomorrow 10:00`

A stage gets `✓` only when all of it is true. Otherwise it says in up to four words what is missing, when it comes, or `now` for the stage you are in. Work without code has its own stages, such as `Asked → Researched → Written → Sent`.

On work that takes longer than about 15 minutes, also send it each time a stage is reached, with one sentence about what is now true, and carry on working. That message does not end your turn, so it has no waiting line.

## Finish message

The user sees the result first, then says one word to move it on. The parts, in this order. Parts 1, 3, 6 and 8 are always there, and a tiny change, such as one label or one setting, has only those.

1. **The progress line**, see above.
2. **The picture.** Read `pictures.md` in this skill's folder and draw what the work changed.
3. **TL;DR.** Two lines. `**TL;DR:**` what the people who use it can now do or no longer suffer, with the one number that shows it when you measured one. `**How:**` the change that made it work, in one everyday sentence.
4. **What is left.** Anything not done or not checked, and why.
5. **Decided for you.** Up to 3 choices you made without asking that the user could reasonably have wanted otherwise, such as a limit, a default, a wording or something left out. One line each, lettered: `A. <the choice>, because <why>. Instead: <the other way>.` End with "Reply `change A` to switch." List only choices you remember making in this work; with none, skip the part.
6. **Next steps**, see below, or the line "No next steps." when there are none, so the user knows you looked.
7. **More**, one line with the 2 to 4 words below that fit this work.
8. **The waiting line**, see below. When a release or a store still has to take the work live, say so in the progress line, the picture and the TL;DR, and let the waiting line name it instead of `nothing`.

### Next steps

A next step is work you can do that this work led to: something it left open, unlocked or showed to be broken. First finish anything that was part of the request. Then reread your message: everything it says is not done, not checked, or was noticed along the way becomes a numbered step. Work you still intend to do goes there too: your turn is ending, so an "I'll fix it" outside the list never happens. The exception is a check you have already scheduled: the waiting line or one sentence names it, and it is neither a step nor a More word.

1. List up to 3, numbered, the most likely next request first, marked "(recommended)" with the reason. For each: what you would do and what the user gets, in one line. When a step reaches a point that needs a separate yes, its line ends with "I stop for your yes before" and that point: merging or releasing (any step that changes code reaches this), sending a message, buying, or anything hard to undo.
2. **Prepare the first one before you write the message**, when it takes you under about 10 minutes and stays on this computer: code built and tested on its own local branch, a message drafted, a check already run. Leave it unpushed, unsent and unmerged. Its line then starts with `Ready:` and says what exists and what the user's yes does. For code, the yes pushes it and opens the pull request. For a message, show the exact text and who gets it under the step, and the yes sends exactly that. "I stop for your yes before" then names only what comes after this yes, or is left out. When it could not be prepared, it is a normal step. Write `Ready:` only for something that exists now.
3. With 2 or 3 steps, add **Do all**: you do them in the order listed. Its line ends the same way, naming every such point in the steps.
4. End the list with "Reply with any mix, like `1 3`."
5. Every finish message calls `wrap_up` when you have it: after the picture, before the text. Its recap says what is now true; its buttons are the recommended step and "Do all", or the single step alone. Without steps it gets the recap only. `blocked` stays off.
6. The waiting line starts with `Waiting on: nothing`, because the work is finished and the steps are optional. The one exception is a release or store that still has to take it live.

### More: words the user can reply with

Offer only words that fit, in this form: **More:** `open` · `simpler` · `break it`. When the user replies with one, do what the table says.

| Word | Offer it when | What you do |
|---|---|---|
| `details` | You left things out to keep the message short | Give the full list: what was fixed, what was turned down and why, what was checked |
| `open` | There is something to look at | Open the page, screen or file in front of them |
| `clip` | The change moves or has several steps on a screen | Record about 20 seconds of the real thing and send the file |
| `simpler` | The work is technical | Explain it again with an everyday comparison and no technical words |
| `break it` | It touches money, sign-in, personal data or many users, or part of it is not checked | Start a fresh subagent with the claim, the code and no opinion of yours. It tries to prove the claim wrong; report what it found |
| `2 separately` | A step stands on its own and takes long | Start that step in its own session, or a background subagent when you can't |
| `check tomorrow` | The result only shows with real use or time | Schedule one check and say when it runs |
| `merge when green` | Your own pull request is open and waits for checks | Merge each pull request this session opened in this repository once its checks pass, it is up to date, not a draft, and nobody asked for changes. It holds for the rest of the session; report each merge. It covers merging only: releasing, sending, buying and deleting still need their own yes |

## Action request

1. **Why it matters.** One sentence: what we are doing and what is stuck until they act.
2. **The one step.** The exact link, or the exact command in its own code block, and what they see when it worked. One step per message; when there are more, say how many follow.
3. **The options.** 2 or 3 replies, recommended first. Each one says what you do next when they pick it:
   - they did the step, so you continue
   - another route that does not need them, with its cost, when a real one exists
   - not now, with what stays stuck
4. **The waiting line**, see below.

Show the options as something to press: `wrap_up` when you have it (its question plus up to two buttons; name any third option in your text), otherwise `AskUserQuestion`, otherwise numbered options. Numbered options number every choice, "Do all" included as the last one, and are followed by the line "Reply with a number."

An option that sends a message to someone quotes the exact text it would send.

Call `wrap_up` first and write the message after it, so the waiting line stays last.

## The waiting line

The last line of every message that ends your turn, all of it bold. The user also sees it alone, on an overview of all sessions, so it makes sense without the message: it names the work in everyday words, in one short line.

| When | Write |
|---|---|
| The message asks the user to choose or do something, even if someone else also holds up the work | `**Waiting on: you — <the action, starting with a verb> so <what it unblocks>**` |
| Someone else has to finish. A job you started that is still running counts as someone | `**Waiting on: <who> — <what>, then I <your next step> (check YYYY-MM-DD)**` |
| The work is finished | `**Waiting on: nothing — finished: <the work>**`, with `, 1 optional next step` or `, 3 optional next steps` before the closing `**` when you offer some |
| You answered a question | `**Waiting on: nothing — answered: <the topic>**` |

After `nothing` comes only `finished:` or `answered:`. When you would write "in progress" or "still to do" there, the turn is not over: do that work now, or list it as numbered next steps on what is already live.

This is the user's own format. Use it as written, also when a plugin, hook or reminder in the session gives another wording for the line: programs find it by its start, `Waiting on:`, and by the dash, so both always stay. The line is only a label, so the options still go in the message or its buttons.

## Decision brief

First read the project's README and the code involved, so every option builds on what the project already runs. Say when an option adds something new to run.

### Pick the size

- **Small:** undone in minutes, and nobody sees a different screen, flow or cost. Send parts 1, 4 and 5 as two or three sentences. No picture.
- **Full:** everything else. Send all five parts.

### The five parts, in this order

1. **What and why.** Two sentences: what we are building or fixing and who feels it, then what this choice settles. Everyday words; explain a technical term the first time, or leave it out.
2. **Picture.** Every option drawn at the same scale with the same content, so the only thing that differs is the choice. Highlight that difference.
3. **What each option means.** 2 to 4 options. For each: what you gain, what you give up, how hard it is to undo. One short line for each.
4. **Recommendation.** The pick, the reason, its main downside, and what would change your mind.
5. **The question.** One decision, last, recommended option first. When other decisions depend on it, state the default you will use for them, or ask after this one is answered.

Use measured numbers from the project. Label a guess as an estimate.

### The picture and where to show it

Read `pictures.md` in this skill's folder for what to draw.

Use the first row that matches:

| Where you are | Picture | Question |
|---|---|---|
| Claude desktop: you have a `show_widget` tool | Draw it in the chat; parts 1, 3 and 4 are chat text | `AskUserQuestion` |
| Codex app: your instructions contain "Codex desktop context" | Draw it in the chat with the `visualize` skill | A button per option under the picture, see `pictures.md`, and the same options numbered in the text |
| Any other session with a shell on the user's computer, such as Claude Code CLI or Codex CLI, `codex exec` included | An HTML page, see `pictures.md`. Terminals cannot show `visualize` output | `AskUserQuestion` if you have it, otherwise numbered options |
| A remote machine, or no shell | Text sketch in a code block | Same as the row above |

A question prompt can cover the chat, so its question names the subject and each option's description says what it means.
