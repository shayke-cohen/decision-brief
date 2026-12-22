import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { type Choice, choicesOf, isAllDone, isFinished, progressOf } from './parse'

const open = atom({ plugin: 'one-press', key: 'open' } as const, '')
const progress = atom({ plugin: 'one-press', key: 'progress' } as const, '')
const told = atom({ plugin: 'one-press', key: 'told' } as const, 0)

/** One line for a session that may still work from an older text of the skill, once per change of it. */
const skillNews = async ($: EngineInterface): Promise<string | undefined> => {
  const home = await $.env.get('HOME')
  const stat = await $.fs.stat(`${home}/.claude/skills/decision-brief/SKILL.md`).catch(() => undefined)
  if (!stat?.mtimeMs || stat.mtimeMs === (await read($, told))) return undefined
  await update($, told, () => stat.mtimeMs)
  if (!(await $.session.messages()).length) return undefined
  return `The user's decision-brief skill was changed on ${new Date(stat.mtimeMs).toISOString()}. If you loaded it before that, load it again with the Skill tool before your next message that ends a turn, and follow the new text.`
}

/** Prompts nobody typed: an open question stays open through them. */
const NOT_A_PERSON = ['task-notification', 'scheduled-trigger', 'peer', 'peer-send-message', 'projects-relay']

const press = async ($: EngineInterface, choice: Choice, message: string) => {
  if (choice.isCareful) {
    const { text } = await $.prompt.read()
    await $.prompt.fill(text.trim() ? { text: `\n${choice.text}`, mode: 'append' } : { text: choice.text })
    $.ui.toast('In your prompt box. Press send to confirm.')
    return
  }
  await update($, open, () => '')
  $.ui.toast(`Sending "${choice.text}"`)
  // Resolves once the prompt is in: it waits while a dialog or a running turn holds the session.
  const refusal = await $.prompt
    .submit({ text: choice.text, asUser: true, consent: `Pressed "${choice.text}"` })
    .then(r => r.drop, () => 'the session refused it')
  if (refusal !== undefined) {
    await update($, open, () => message)
    $.ui.toast(`Not sent: ${refusal}. Press again or type it.`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const last = (await $.session.messages()).at(-1)
    if (last?.role === 'assistant' && choicesOf(last.text).length) await update($, open, () => last.text)
    return result
  })

  on('prompt.submit', async ($, e, next) => {
    const kind = e.origin?.kind
    const isPerson = kind === 'plugin' ? 'asUser' in e.origin! && e.origin.asUser === true : !NOT_A_PERSON.includes(kind ?? '')
    if (isPerson) {
      await update($, open, () => '')
      await update($, progress, line => (isAllDone(line) ? '' : line))
    }
    const news = e.command ? undefined : await skillNews($)
    return next(news ? { ...e, context: [...(e.context ?? []), news] } : e)
  })

  on('turn.step', async function* ($, e, next) {
    const result = yield* next(e)
    const line = e.agentId ? undefined : progressOf(result.answer)
    if (line) await update($, progress, () => line)
    return result
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      if (choicesOf(e.answer).length) await update($, open, () => e.answer)
      if (isFinished(e.answer)) await update($, progress, () => '')
    }
    return next(e)
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const text = e.props.text.trim()
    const message = e.props.isSummary ? '' : await read($, open)
    if (!text || !message.trim().endsWith(text)) return next(e)
    const choices = choicesOf(text)
    if (!choices.length) return next(e)

    const { Box, Button } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" gap={1}>
        {await next(e)}
        <Box flexWrap="wrap" gap={1}>
          {choices.map(choice => (
            <Button
              key={choice.key}
              label={choice.isCareful ? `${choice.text} (fills your box)` : choice.text}
              onPress={() => press($, choice, message)}
            />
          ))}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const line = await read($, progress)
    if (e.props.hasSurvey || !line || isAllDone(line)) return next(e)
    const { Text } = $.ui.resolve(e)
    return <Text dimColor>{line}</Text>
  })
}
