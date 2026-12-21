// Where the card of a hint goes: under its icon, centred on it, kept inside the screen; above the
// icon when there is no room below. All numbers are pixels in the viewport.
export interface HintBox {
  height: number
  left: number
  top: number
  width: number
}

export interface HintPosition {
  left: number
  top: number
}

const screenMargin = 8
const iconGap = 6

export function getHintPosition(
  anchor: HintBox,
  card: { height: number; width: number },
  viewport: { height: number; width: number },
): HintPosition {
  const centred = anchor.left + anchor.width / 2 - card.width / 2
  const left = Math.max(screenMargin, Math.min(centred, viewport.width - card.width - screenMargin))

  const below = anchor.top + anchor.height + iconGap
  const above = anchor.top - iconGap - card.height
  const fitsBelow = below + card.height <= viewport.height - screenMargin
  const top = fitsBelow || above < screenMargin ? below : above

  return { left, top }
}
