import { type By, reader } from './by.ts'

/** Lists the items under the value that `by` reads from each one. */
export function groupBy<T, K extends PropertyKey>(
  list: readonly T[],
  by: (item: T) => K,
): Partial<Record<K, T[]>>
export function groupBy<T, K extends keyof T>(
  list: readonly T[],
  by: K,
): Partial<Record<Extract<T[K], PropertyKey>, T[]>>
export function groupBy<T>(list: readonly T[], by: By<T>): Partial<Record<PropertyKey, T[]>> {
  const groups = new Map<PropertyKey, T[]>()
  const read = reader(by)
  for (const item of list) {
    const key = read(item) as PropertyKey
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  // fromEntries defines each key, so a group called `__proto__` is only a group.
  return Object.fromEntries(groups)
}

/** Counts the items for each value that `by` reads. */
export function countBy<T, K extends PropertyKey>(
  list: readonly T[],
  by: (item: T) => K,
): Partial<Record<K, number>>
export function countBy<T, K extends keyof T>(
  list: readonly T[],
  by: K,
): Partial<Record<Extract<T[K], PropertyKey>, number>>
export function countBy<T>(list: readonly T[], by: By<T>): Partial<Record<PropertyKey, number>> {
  const counts = new Map<PropertyKey, number>()
  for (const key of list.map(reader(by)) as PropertyKey[]) {
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Object.fromEntries(counts)
}

/** Files each item under the value that `by` reads. When two have the same one, the last wins. */
export function keyBy<T, K extends PropertyKey>(
  list: readonly T[],
  by: (item: T) => K,
): Partial<Record<K, T>>
export function keyBy<T, K extends keyof T>(
  list: readonly T[],
  by: K,
): Partial<Record<Extract<T[K], PropertyKey>, T>>
export function keyBy<T>(list: readonly T[], by: By<T>): Partial<Record<PropertyKey, T>> {
  const read = reader(by)
  return Object.fromEntries(list.map((item) => [read(item) as PropertyKey, item]))
}

/** Splits a list in two: the items that pass a test, and the rest. */
export function partition<T, S extends T>(
  list: readonly T[],
  test: (item: T) => item is S,
): [pass: S[], rest: Exclude<T, S>[]]
export function partition<T>(list: readonly T[], test: (item: T) => boolean): [pass: T[], rest: T[]]
export function partition<T>(
  list: readonly T[],
  test: (item: T) => boolean,
): [pass: T[], rest: T[]] {
  const parts: [T[], T[]] = [[], []]
  for (const item of list) parts[test(item) ? 0 : 1].push(item)
  return parts
}

/** Counts how many times an item appears. */
export function countOccurrences<T>(list: readonly T[], item: T): number {
  return list.filter((other) => Object.is(other, item) || other === item).length
}
