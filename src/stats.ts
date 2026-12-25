import { type By, reader } from './by.ts'

/**
 * Adds numbers and corrects the rounding error that builds up on the way:
 * `sum([0.1, 0.2, 0.3])` is `0.6`.
 *
 * @throws {TypeError} if a value is not a number, instead of joining it as text.
 */
export function sum(list: readonly number[]): number
export function sum<T>(list: readonly T[], by: By<T, number>): number
export function sum<T>(list: readonly T[], by?: By<T, number>): number {
  // Neumaier's algorithm: `lost` keeps the digits that each addition drops.
  let total = 0
  let lost = 0
  for (const value of list.map(reader(by))) {
    if (typeof value !== 'number') throw new TypeError(`Expected a number and got ${typeof value}`)
    const next = total + value
    lost += Math.abs(total) >= Math.abs(value) ? total - next + value : value - next + total
    total = next
  }
  return Number.isFinite(total) ? total + lost : total
}

/** The average, or `undefined` for an empty list. */
export function mean(list: readonly number[]): number | undefined
export function mean<T>(list: readonly T[], by: By<T, number>): number | undefined
export function mean<T>(list: readonly T[], by?: By<T, number>): number | undefined {
  return list.length > 0 ? sum(list.map(reader(by))) / list.length : undefined
}

/** The value in the middle, or `undefined` for an empty list. */
export function median(list: readonly number[]): number | undefined
export function median<T>(list: readonly T[], by: By<T, number>): number | undefined
export function median<T>(list: readonly T[], by?: By<T, number>): number | undefined {
  const values = list.map(reader(by)).sort((a, b) => a - b)
  const middle = Math.floor(values.length / 2)
  // With an even count, the median is between the two values in the middle.
  return mean(values.slice(values.length % 2 === 0 ? Math.max(0, middle - 1) : middle, middle + 1))
}

/** The item that appears the most, or `undefined` for an empty list. The first one wins a tie. */
export function mode<T>(list: readonly T[]): T | undefined {
  const counts = new Map<T, number>()
  for (const item of list) counts.set(item, (counts.get(item) ?? 0) + 1)
  let best: [item: T | undefined, count: number] = [undefined, 0]
  for (const entry of counts) if (entry[1] > best[1]) best = entry
  return best[0]
}

/** The population variance, or `undefined` for an empty list. */
export function variance(list: readonly number[]): number | undefined
export function variance<T>(list: readonly T[], by: By<T, number>): number | undefined
export function variance<T>(list: readonly T[], by?: By<T, number>): number | undefined {
  const values = list.map(reader(by))
  const center = mean(values)
  return center === undefined ? undefined : mean(values.map((value) => (value - center) ** 2))
}

/** The population standard deviation, or `undefined` for an empty list. */
export function standardDeviation(list: readonly number[]): number | undefined
export function standardDeviation<T>(list: readonly T[], by: By<T, number>): number | undefined
export function standardDeviation<T>(list: readonly T[], by?: By<T, number>): number | undefined {
  const result = variance(list.map(reader(by)))
  return result === undefined ? undefined : Math.sqrt(result)
}
