import { type By, reader } from './by.ts'

/** Drops repeated items and keeps the first of each. */
export function distinct<T>(list: readonly T[], by?: By<T>): T[] {
  const read = reader(by)
  const seen = new Set<unknown>()
  return list.filter((item) => {
    const value = read(item)
    if (seen.has(value)) return false
    seen.add(value)
    return true
  })
}

/** The different items of both lists. */
export function union<T>(a: readonly T[], b: readonly T[], by?: By<T>): T[] {
  return distinct([...a, ...b], by)
}

/** The items of the first list that are in the second. */
export function intersection<T>(a: readonly T[], b: readonly T[], by?: By<T>): T[] {
  const read = reader(by)
  const other = new Set(b.map(read))
  return a.filter((item) => other.has(read(item)))
}

/** The items of the first list that are not in the second. */
export function difference<T>(a: readonly T[], b: readonly T[], by?: By<T>): T[] {
  const read = reader(by)
  const other = new Set(b.map(read))
  return a.filter((item) => !other.has(read(item)))
}

/** Whether two lists have the same items in the same order. Objects are the same when they are one. */
export function isEqual(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && startsAt(a, b, 0)
}

/** The position where a run of items starts inside a list, or `-1`. */
export function findSequence(list: readonly unknown[], sequence: readonly unknown[]): number {
  for (let at = 0; at <= list.length - sequence.length; at++) {
    if (startsAt(list, sequence, at)) return at
  }
  return -1
}

function startsAt(list: readonly unknown[], sequence: readonly unknown[], at: number): boolean {
  return sequence.every((item, i) => item === list[at + i] || Object.is(item, list[at + i]))
}
