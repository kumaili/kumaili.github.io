// An invented quote for 1,000 cartons. None of these numbers come from a real price list.
export const YESTERDAY = 5 // what foil cost per sheet when the first quote was sent
export const lines: [string, number][] = [['Board', 48], ['Printing', 36]]
const FOIL_SHEETS = 6
export const foil = (rate: number) => rate * FOIL_SHEETS
export const total = (rate: number) => lines.reduce((sum, [, cost]) => sum + cost, foil(rate))
export const verdict = (rate: number) => rate === YESTERDAY
  ? `Same rate, same price. Both customers pay ${total(rate)}.`
  : `Foil went from ${YESTERDAY} to ${rate}. The next customer pays ${total(rate)}. Yesterday’s customer still pays ${total(YESTERDAY)}.`
