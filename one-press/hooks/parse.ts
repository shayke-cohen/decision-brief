export type Choice = {
  key: string
  /** What the button says, and exactly what a press sends. */
  text: string
  /** True when the press only fills the prompt box, so the person still sends it. */
  isCareful: boolean
}

const CAREFUL =
  /\b(send|sends|sending|post|posts|posting|merge|merges|merging|release|releases|releasing|publish\w*|deploy\w*|submit\w*|delet\w*|remov\w*|buy\w*|purchas\w*|pay|pays|paying|refund\w*|approv\w*)\b/i
const WORDS = /^(details|open|clip|simpler|break it|check tomorrow|merge when green|\d separately)$/
const MAX_LABEL = 44

const plain = (s: string) => s.replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim()

/** Leaves out "I stop for your yes before …": that part is not what the press starts. */
const withoutStops = (s: string) => s.replace(/I stop for your yes before[^.]*\.?/gi, '')

export const labelOf = (item: string): string => {
  const clean = (s: string) =>
    plain(s)
      .replace(/^Ready:\s*/i, '')
      .replace(/\((?:recommended)[^)]*\)/gi, '')
      .replace(/^\s*Ready:\s*/i, '')
      .replace(/\s+/g, ' ')
      .replace(/[\s:.,–—-]+$/, '')
      .trim()
  const bold = [...item.matchAll(/\*\*(.+?)\*\*/g)].map(m => clean(m[1] ?? '')).find(s => s.length > 2)
  const first = (bold ?? clean(item)).split(/[.:;]\s|\s[–—]\s/)[0] ?? ''
  if (first.length <= MAX_LABEL) return first
  const cut = first.slice(0, MAX_LABEL)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 20))}…`
}

type Item = { number: number; text: string }

/** The last numbered list the message asks an answer to; [] when it asks for none. */
const answerList = (lines: readonly string[]): Item[] => {
  const lists: { items: Item[]; from: number; to: number }[] = []
  let isCode = false
  lines.forEach((line, i) => {
    if (/^\s*```/.test(line)) isCode = !isCode
    if (isCode) return
    const m = /^(\d)\.\s+(.+)$/.exec(line)
    if (m) {
      const number = Number(m[1])
      const list = lists.at(-1)
      if (number === 1) lists.push({ items: [{ number, text: m[2]! }], from: i, to: i })
      else if (list && number === list.items.length + 1) {
        list.items.push({ number, text: m[2]! })
        list.to = i
      }
    } else if (/^\s{2,}\S/.test(line) && lists.length) {
      const list = lists.at(-1)!
      list.items.at(-1)!.text += ` ${line.trim()}`
      list.to = i
    }
  })
  const list = lists.at(-1)
  if (!list) return []
  const before = lines.slice(0, list.from).filter(l => l.trim()).at(-1) ?? ''
  const isStep = /^\W*next steps\W*$/i.test(plain(before))
  const isAsked = lines.slice(list.to + 1).some(l => !/^#/.test(l) && /\breply (with|yes|\d)/i.test(plain(l)))
  return isStep || isAsked ? list.items : []
}

/** The replies a message spells out: `Reply "Merge when green" or "Not yet"`. */
const quotedReplies = (lines: readonly string[]): string[] => {
  const line = lines.filter(l => !/^[#>|]/.test(l) && /\breply (with )?["“]/i.test(l)).at(-1)
  if (!line) return []
  const asked = line.slice(line.search(/\breply (with )?["“]/i))
  return [...asked.matchAll(/["“]([^"“”]{1,40})["”]/g)].map(m => m[1]!.trim()).slice(0, 4)
}

/** The choices of a message that ends the way the decision-brief skill ends one. */
export const choicesOf = (message: string): Choice[] => {
  const lines = message.trimEnd().split('\n')
  if (!/^\W*Waiting on:/i.test(lines.at(-1) ?? '')) return []

  const items = answerList(lines)
  const isRisky = items.some(i => CAREFUL.test(withoutStops(i.text)))
  const steps = items.map(({ number, text }): Choice => {
    const label = labelOf(text)
    const isAll = /^do all\b/i.test(label)
    return {
      key: `step-${number}`,
      text: `${number}. ${label}`,
      isCareful: isAll ? isRisky : CAREFUL.test(withoutStops(text)),
    }
  })

  const changes = lines.some(l => /reply.*`?change [A-C]/i.test(l))
    ? lines.flatMap((l): Choice[] => {
        const m = /^\**([A-C])\.\**\s/.exec(l)
        return m ? [{ key: `change-${m[1]}`, text: `change ${m[1]}`, isCareful: false }] : []
      })
    : []

  const replies = items.length
    ? []
    : quotedReplies(lines).map((text): Choice => ({ key: `reply-${text}`, text, isCareful: CAREFUL.test(text) }))

  const more = lines.find(l => /^\W*More:/i.test(l)) ?? ''
  const words = [...more.matchAll(/`([^`]+)`/g)]
    .map(m => m[1]!.trim())
    .filter(w => WORDS.test(w))
    .map((w): Choice => ({ key: `more-${w}`, text: w, isCareful: CAREFUL.test(w) }))

  return [...steps, ...replies, ...changes, ...words]
}

/** The last `Asked ✓ → Built: now` line of a text, or undefined. */
export const progressOf = (text: string): string | undefined => {
  let isCode = false
  return text
    .split('\n')
    .filter(l => {
      if (/^\s*```/.test(l)) isCode = !isCode
      return !isCode
    })
    .map(plain)
    .filter(l => l.length < 200 && l.includes('✓') && l.split('→').length >= 3 && !l.startsWith('|'))
    .at(-1)
}

/** True when every stage is done, so there is nothing left to watch. */
export const isAllDone = (line: string) => line.split('→').every(s => s.includes('✓'))

/** True when the message says the work waits on nothing, so there is no progress to keep in view. */
export const isFinished = (message: string) => /^\W*Waiting on:\W*nothing\b/i.test(message.trimEnd().split('\n').at(-1) ?? '')
