import {isModifiable} from './modifiers'

const ZERO_WIDTH_JOINER = '\u{200d}'
const VARIATION_16 = 0xfe0f

export function applyTone(sequence: string, tone: number): string {
  const sequenceWithToneRemoved = removeTone(sequence)
  if (!isToneable(sequenceWithToneRemoved)) return sequence
  const modifier = toneModifier(tone)
  if (!modifier) return sequence
  return sequenceWithToneRemoved
    .split(ZERO_WIDTH_JOINER)
    .map(emoji => (isToneable(emoji) ? tint(emoji, modifier) : emoji))
    .join(ZERO_WIDTH_JOINER)
}

export function applyTones(sequence: string, tones: number[]): string {
  const sequenceWithToneRemoved = removeTone(sequence)
  if (!isToneable(sequenceWithToneRemoved)) return sequence
  const modifiers = tones.map(t => toneModifier(t))
  return sequenceWithToneRemoved
    .split(ZERO_WIDTH_JOINER)
    .map(emoji => {
      if (!isToneable(emoji)) return emoji
      const modifier = modifiers.shift()
      return modifier ? tint(emoji, modifier) : emoji
    })
    .join(ZERO_WIDTH_JOINER)
}

// Applying a tone replaces the variation selector (U+FE0F) that follows some
// base emoji, for example the pointing finger or the detective. Once the tone is
// stripped again that selector is gone, so also look the sequence up with it
// restored after the first code point.
function isToneable(sequence: string): boolean {
  if (isModifiable(sequence)) return true
  const [first, ...rest] = [...sequence]
  return first !== undefined && isModifiable([first, '\u{fe0f}', ...rest].join(''))
}

export function removeTone(emoji: string): string {
  return [...emoji].filter(ch => !isTone(ch.codePointAt(0)!)).join('')
}

function tint(emoji: string, tone: number): string {
  const points = [...emoji].map(p => p.codePointAt(0)!)
  if (points[1] && (isTone(points[1]) || points[1] === VARIATION_16)) {
    points[1] = tone
  } else {
    points.splice(1, 0, tone)
  }
  return String.fromCodePoint(...points)
}

function isTone(point: number): boolean {
  return point >= 0x1f3fb && point <= 0x1f3ff
}

function toneModifier(id: number): number | null {
  switch (id) {
    case 1:
      return 0x1f3fb
    case 2:
      return 0x1f3fc
    case 3:
      return 0x1f3fd
    case 4:
      return 0x1f3fe
    case 5:
      return 0x1f3ff
    default:
      return null
  }
}
