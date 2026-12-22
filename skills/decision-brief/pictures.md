# Pictures for the decision-brief skill

## The result, in a finish message

Pick by what the work changed. One picture; two when the work changed two different things, such as a flow and its speed.

| The work changed | Draw |
|---|---|
| A screen | Before and after side by side, from real screenshots when you have them |
| A bug or behaviour | The same example twice: what the user got before, what they get now |
| A flow or process | The old flow above the new one, the changed steps highlighted |
| How parts connect, or a new service or integration | A context diagram: the product in the middle, who and what it talks to around it, new parts and arrows highlighted |
| Speed, size, cost, counts | Before and after bars on one scale, with the numbers on them |
| Text, settings, data | A before and after table |
| Many pieces over a long session | A strip of the pieces in order, each marked live, not live yet or not checked |

- Label the two sides "Before" and "After", use the product's real names, and highlight only what changed.
- Draw only what you know. Bars need measured numbers; without them, draw the behaviour instead. Mark a drawn screen "sketch".
- Something not live yet or not checked says so in the picture too.
- A tiny change, such as one label or one setting, gets the TL;DR with "before → after" in words and no picture.

Where it goes: with a `show_widget` tool, or the `visualize` skill in the Codex app, draw it in the chat before you call `wrap_up`. Anywhere else, draw it in the message as a table or as a text sketch in a code block, at most 12 lines high and 80 characters wide. The message makes sense without the picture, because a phone or a terminal may not show it.

### Buttons under the picture

When you draw in the chat and the message has next steps or More words, put them under the picture as controls, in the same drawing: a checkbox per step, a "Do selected" button, and a button per More word. Copy the file for where you are from this skill's folder, replace the example picture and labels, and delete what you don't use.

| Drawing with | Copy | A press |
|---|---|---|
| `show_widget` | `finish.html` | Puts the reply in the user's message box, and they send it |
| `visualize` in the Codex app | `finish-codex.html`, with `RENAME` replaced by a short name of your own | Asks the user to confirm, then sends the reply |

In a decision brief in the Codex app, use the same file with one button per option instead of the checkboxes: `data-say="1"` with the option's name as its label, the recommended one as `btn btn-primary`.

The message text always lists the same steps, options and words, because the buttons may not show.

## The options, in a decision brief

| The choice is about | Draw |
|---|---|
| A screen | Now, then each option, as small screens with the project's real labels |
| Architecture | The same boxes and arrows per option, changed parts highlighted |
| A process | One flow per option, marking the step where they part |
| Timing or order | Lanes on one time scale, animated with a replay button |
| Cost, speed, size | Bars on one scale |
| Code or API shape | Short snippets side by side |

## The page, when there is no drawing tool

1. Copy `template.html` from this skill's folder to `${TMPDIR:-/tmp}/decision-brief/<topic>.html`.
2. Replace the example text and pictures inside `<main>` and keep its skeleton: the question as the heading, why, one card per option side by side (picture, then gain, give up, undo), the recommendation, how to answer. The example pictures are building blocks: small screens, box-and-arrow flows, animated time lanes. Use the ones that fit, and let their content set their height. Write the page with your file tool, not an inline shell script.
3. Open it with `open` (macOS) or `xdg-open` (Linux). Codex's sandbox blocks this, so there ask for permission to run it outside the sandbox.
4. In the terminal, still write parts 1, 3, 4 and 5 briefly. Give the page's full path, or, when it did not open, the full `open <path>` command in its own code block just before the question.

The page is a local file. Keep it local, and leave secrets and customer data out of it.
