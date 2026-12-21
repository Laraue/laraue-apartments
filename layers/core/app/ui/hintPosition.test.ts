import { describe, expect, it } from 'vitest'

import { getHintPosition } from './hintPosition'

const viewport = { height: 800, width: 375 }
const card = { height: 100, width: 280 }
const icon = (left: number, top: number) => ({ height: 20, left, top, width: 20 })

describe('getHintPosition', () => {
  it('centres the card under the icon', () => {
    expect(getHintPosition(icon(170, 200), card, viewport)).toEqual({ left: 40, top: 226 })
  })

  it('keeps the card inside the left edge of the screen', () => {
    expect(getHintPosition(icon(10, 200), card, viewport).left).toBe(8)
  })

  it('keeps the card inside the right edge of the screen', () => {
    expect(getHintPosition(icon(350, 200), card, viewport).left).toBe(375 - 280 - 8)
  })

  it('puts the card above the icon when there is no room below', () => {
    expect(getHintPosition(icon(170, 740), card, viewport).top).toBe(740 - 6 - 100)
  })

  it('stays below when there is no room above either', () => {
    const short = { height: 120, width: 375 }

    expect(getHintPosition(icon(170, 60), card, short).top).toBe(86)
  })
})
