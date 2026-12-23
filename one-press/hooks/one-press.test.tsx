import { expect, test } from 'claude-code/testing'

import { choicesOf, progressOf } from './parse'

const FINISH = `Asked ✓ → Written ✓ → Checked: made-up samples → Live ✓

**TL;DR:** Agents now get the next step ready.
**How:** I added eight ideas.

**Decided for you**
A. Agents prepare only the first step, to limit wasted work. Instead: prepare all.
B. It covers only that session. Instead: every ready one.

Reply \`change A\` or \`change B\` to switch.

**Next steps**
1. **Build the first version (recommended, saves the most typing):** real buttons. I stop for your yes before adding it to your other sessions.
2. **Check real sessions tomorrow:** I read how they finished.
3. **Do all:** 1, then 2, with the same stop.

Should I build it? Reply with any mix, like \`1 2\`.

**More:** \`simpler\` · \`break it\`

**Waiting on: nothing — finished: eight new ideas, 2 optional next steps**`

const READY = `**Next steps**

1. Ready: (recommended) I drafted a Slack announcement so all 14 managers know. Your yes sends this exact message to **#sales-managers**:

   > The weekly sales report now arrives on Sundays.

Reply \`1\` to send it.

**Waiting on: nothing — finished: report moved to Sunday, 1 optional next step**`

const texts = (m: string) => choicesOf(m).map(c => c.text)

test('a finish message gives its steps, changes and words', () => {
  expect(texts(FINISH)).toEqual([
    '1. Build the first version',
    '2. Check real sessions tomorrow',
    '3. Do all',
    'change A',
    'change B',
    'simpler',
    'break it',
  ])
  expect(choicesOf(FINISH).some(c => c.isCareful)).toBe(false)
})

test('a choice that sends, merges or releases is careful, and so is Do all with one in it', () => {
  expect(choicesOf(READY).map(c => c.isCareful)).toEqual([true])
  const m = `1. **Merge and clear (recommended)**: the floor is right.\n2. **Not now**: nothing changes.\n3. **Do all:** both.\n\nReply with 1, 2 or 3.\n\n**Waiting on: you — approve it so the floor is right**`
  expect(choicesOf(m).map(c => c.isCareful)).toEqual([true, false, true])
})

test('a message that asks nothing gets no buttons', () => {
  expect(texts('I did three things:\n1. Read it\n2. Fixed it\n3. Ran it\n\n**Waiting on: nothing — finished: the fix**')).toEqual([])
  expect(texts('1. **A**\n2. **B**\n\nReply with a number.')).toEqual([])
  expect(texts('```\n1. code\n2. more\n```\nReply with a number.\n\nWaiting on: nothing')).toEqual([])
})

test('the steps of a plan get no buttons, also when a draft reply follows', () => {
  expect(texts('## Steps\n\n1. **Port the code back.** It is ahead.\n2. **Rename the app.**\n\n## Reply to Dana, with the plan\n\n> Neither, actually.\n\nWaiting on: the user — your yes to send the reply')).toEqual([])
})

test('replies a message spells out become buttons', () => {
  const m = 'Should I merge it once CI is green? Reply "Merge when green" or "Not yet".\n\nWaiting on: the user — say whether to merge it'
  expect(choicesOf(m).map(c => [c.text, c.isCareful])).toEqual([['Merge when green', true], ['Not yet', false]])
  expect(texts('He said "yes" in his reply to "Dana".\n\nWaiting on: nothing')).toEqual([])
})

test('only known words become buttons', () => {
  expect(texts('**More:** `rm -rf` · `break it` · `merge when green`\n\n**Waiting on: nothing — finished: x**')).toEqual(['break it', 'merge when green'])
})

test('the progress line is found, and a table or prose is not', () => {
  expect(progressOf('`Asked ✓ → Built ✓ → Live: now`\n\nText')).toBe('Asked ✓ → Built ✓ → Live: now')
  expect(progressOf('| a ✓ → b → c |\nPay → Order → Done')).toBe(undefined)
})

const message = (text: string) => ({ plugin: 'one-press', component: 'AssistantMessage', requestId: 'm1', props: { text, isFirstOfReply: true } }) as const

const engine = (on: any, seen: { sent: any[]; filled: any[]; refuse?: string }, draft = '', history: any[] = []) => {
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.messages', () => ({ value: history }))
  on('turn.complete', (_: any, e: any) => ({ text: e.answer }))
  on('env.get', () => ({ value: '/home' }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: 1000, isLink: false, version: 'v' } }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: draft, cursor: draft.length } }))
  on('prompt.fill', (_: any, e: any) => (seen.filled.push(e), { isFilled: true }))
  on('prompt.submit', (_: any, e: any) => (seen.sent.push(e), seen.refuse ? { drop: seen.refuse } : { text: e.text }))
  // Stands for Claude Code's own drawing beneath the mod: the message's text, or nothing above the prompt.
  on('ui.render', ($: any, e: any) => {
    const { Box, Text } = $.ui.resolve(e)
    return e.component === 'AssistantMessage' ? <Text>{e.props.text}</Text> : <Box />
  })
}

const done = (answer: string) => ({ answer, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' }) as const

test('one press sends the words on the button, on every surface, and closes the choices', async ($, on) => {
  const seen = { sent: [] as any[], filled: [] as any[] }
  engine(on, seen)
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    await $.turn.complete(done(FINISH))
    const ui = await $.ui.mount({ ...message(FINISH), surface })
    await ui.press({ key: 'step-1' })
    expect(seen.sent.at(-1).text).toBe('1. Build the first version')
    expect(await ui.find({ type: 'Button', key: 'step-1' })).toBeFalsy()
    await ui.unmount()
  }
  expect(seen.sent.length).toBe(4)
  expect(seen.filled.length).toBe(0)
})

test('a careful press only fills the box and keeps a draft', async ($, on) => {
  const seen = { sent: [] as any[], filled: [] as any[] }
  engine(on, seen, 'half a thought')
  await $.turn.complete(done(READY))
  const ui = await $.ui.mount({ ...message(READY), surface: 'desktop' })
  await ui.press({ key: 'step-1' })
  expect(seen.sent.length).toBe(0)
  expect(seen.filled[0].mode).toBe('append')
  await ui.unmount()
})

test('an older message gets no buttons', async ($, on) => {
  engine(on, { sent: [], filled: [] })
  await $.turn.complete(done(FINISH))
  const ui = await $.ui.mount({ ...message(READY), surface: 'desktop' })
  expect(await ui.find({ type: 'Button' })).toBeFalsy()
  await ui.unmount()
})

test('after a reload the choices of the last message come back', async ($, on) => {
  engine(on, { sent: [], filled: [] }, '', [{ role: 'assistant', text: FINISH, toolUses: [] }])
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...message(FINISH), surface: 'desktop' })
  expect(await ui.find({ type: 'Button', key: 'step-1' })).toBeTruthy()
  await ui.unmount()
})

test('a typed prompt closes the choices, a background notice does not', async ($, on) => {
  engine(on, { sent: [], filled: [] })
  await $.turn.complete(done(FINISH))
  const ui = await $.ui.mount({ ...message(FINISH), surface: 'desktop' })
  await $.prompt.submit({ text: 'a build finished', origin: { kind: 'task-notification' } } as any)
  expect(await ui.find({ type: 'Button', key: 'step-1' })).toBeTruthy()
  await $.prompt.submit({ text: 'something else', origin: { kind: 'composer' } } as any)
  expect(await ui.find({ type: 'Button', key: 'step-1' })).toBeFalsy()
  await ui.unmount()
})

const BAND = { plugin: 'one-press', component: 'AbovePrompt', requestId: 'above-prompt', props: { hasSurvey: false, bodyColumns: 80 } } as any

test('the progress line stays above the prompt until every stage is done', async ($, on) => {
  engine(on, { sent: [], filled: [] })
  let answer = 'Asked ✓ → Built ✓ → Checked: now\n\nCopying is done.'
  on('turn.step', async function* (_: any, e: any) {
    return { turnId: e.turnId, index: e.index, answer, toolUses: [], stopReason: 'end_turn', usage: null }
  })
  const step = async () => {
    const s: any = $.turn.step({ turnId: 't1', index: 0, model: 'test' } as any)
    if (s?.[Symbol.asyncIterator]) for await (const _ of s) void _
    await s
  }
  await step()
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Checked: now/ }))?.text).toBe('Asked ✓ → Built ✓ → Checked: now')
  answer = 'Asked ✓ → Built ✓ → Checked ✓'
  await step()
  expect(await ui.find({ type: 'Text', text: /Checked/ })).toBeFalsy()
  answer = 'Asked ✓ → Built ✓ → Checked: iOS only'
  await step()
  expect(await ui.find({ type: 'Text', text: /Checked: iOS/ })).toBeTruthy()
  await $.turn.complete(done(FINISH))
  expect(await ui.find({ type: 'Text', text: /Checked/ })).toBeFalsy()
  await ui.unmount()
})

test('a refused press brings the buttons back', async ($, on) => {
  const seen = { sent: [] as any[], filled: [] as any[], refuse: 'a limit was reached' }
  engine(on, seen)
  await $.turn.complete(done(FINISH))
  const ui = await $.ui.mount({ ...message(FINISH), surface: 'desktop' })
  await ui.press({ key: 'step-1' })
  expect(seen.sent.length).toBe(1)
  expect(await ui.find({ type: 'Button', key: 'step-1' })).toBeTruthy()
  await ui.unmount()
})

test('a session that began before the skill changed is told once', async ($, on) => {
  const seen = { sent: [] as any[], filled: [] as any[] }
  engine(on, seen, '', [{ role: 'assistant', text: 'Hi', toolUses: [] }])
  await $.prompt.submit({ text: 'one', origin: { kind: 'composer' } } as any)
  await $.prompt.submit({ text: 'two', origin: { kind: 'composer' } } as any)
  expect(seen.sent[0].context.length).toBe(1)
  expect(seen.sent[0].context[0]).toMatch(/load it again/)
  expect(seen.sent[1].context).toBe(undefined)
})

test('a new session is told nothing', async ($, on) => {
  const seen = { sent: [] as any[], filled: [] as any[] }
  engine(on, seen)
  await $.prompt.submit({ text: 'one', origin: { kind: 'composer' } } as any)
  expect(seen.sent[0].context).toBe(undefined)
})
