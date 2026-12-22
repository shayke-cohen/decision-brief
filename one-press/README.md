# One press

Agents that follow the decision-brief skill end a message with numbered steps, words like `break it`, and a `Waiting on:` line. This mod draws those choices as buttons under the message, so one press answers.

- A press sends exactly the words on the button.
- A choice that sends a message, merges, releases, buys or deletes only fills your prompt box. You press send.
- If a press can't be sent, the buttons come back and a note says why.
- The buttons go away once you answer. A background notice does not remove them.
- The last progress line (`Asked ✓ → Built: now`) stays above the prompt until every stage is done or the work is finished.
- Replies a message spells out, such as `Reply "Merge when green" or "Not yet"`, get buttons too.
- When the decision-brief skill changes, a session that is already running is told once to load it again.

It needs no setup, reads only the conversation it runs in and the date of the skill file, and sends nothing anywhere else.
