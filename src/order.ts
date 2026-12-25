import { type By, reader } from './by.ts'

export type Direction = 'asc' | 'desc'

let collator: Intl.Collator | undefined

const isMissing = (value: unknown): boolean =>
  value === undefined || value === null || Number.isNaN(value)

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'string' && typeof b === 'string') {
    collator ??= new Intl.Collator()
    return collator.compare(a, b)
  }
  const [left, right] = [a as number, b as number]
  return left < right ? -1 : left > right ? 1 : 0
}

function comparer<T>(direction: Direction, by: readonly By<T>[]): (a: T, b: T) => number {
  const readers = by.length > 0 ? by.map((key) => reader(key)) : [reader<T, unknown>(undefined)]
  const sign = direction === 'desc' ? -1 : 1
  return (a, b) => {
    for (const read of readers) {
      const [left, right] = [read(a), read(b)]
      // What is missing goes last in both directions.
      const missing = Number(isMissing(left)) - Number(isMissing(right))
      if (missing !== 0) return missing
      const result = isMissing(left) ? 0 : compare(left, right) * sign
      if (result !== 0) return result
    }
    return 0
  }
}

/**
 * Returns a sorted copy. Numbers and dates go by size, and text goes by the
 * alphabet of the user's language. With several keys, each one breaks the ties
 * of the one before. `null`, `undefined` and `NaN` go last.
 */
export function sort<T>(
  list: readonly T[],
  direction: Direction = 'asc',
  ...by: readonly By<T>[]
): T[] {
  // The native sort always puts undefined last, so it needs no comparison.
  return [...list].sort(comparer(direction, by))
}

/** Whether a list already has the order that `sort` would give it. */
export function isSorted<T>(
  list: readonly T[],
  direction: Direction = 'asc',
  ...by: readonly By<T>[]
): boolean {
  const compareItems = comparer(direction, by)
  return list.every((item, i) => i === 0 || compareItems(list[i - 1] as T, item) <= 0)
}

/** The item with the smallest value, or `undefined` for an empty list. */
export function min<T>(list: readonly T[], by?: By<T>): T | undefined {
  return first(list, 'asc', by)
}

/** The item with the largest value, or `undefined` for an empty list. */
export function max<T>(list: readonly T[], by?: By<T>): T | undefined {
  return first(list, 'desc', by)
}

function first<T>(list: readonly T[], direction: Direction, by?: By<T>): T | undefined {
  const compareItems = comparer(direction, by === undefined ? [] : [by])
  let best = list[0]
  for (const item of list) if (compareItems(item, best as T) < 0) best = item
  return best
}
