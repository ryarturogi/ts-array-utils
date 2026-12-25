/**
 * Cuts a list into pieces of `size`. The last one can be shorter.
 *
 * @throws {RangeError} if `size` is not a whole number above zero.
 */
export function chunk<T>(list: readonly T[], size: number): T[][] {
  checkSize(size)
  const chunks: T[][] = []
  for (let i = 0; i < list.length; i += size) chunks.push(list.slice(i, i + size))
  return chunks
}

/**
 * Every run of `size` neighbors: `windows([1, 2, 3], 2)` is `[[1, 2], [2, 3]]`.
 *
 * @throws {RangeError} if `size` is not a whole number above zero.
 */
export function windows<T>(list: readonly T[], size: number): T[][] {
  checkSize(size)
  return list.slice(size - 1).map((_, i) => list.slice(i, i + size))
}

function checkSize(size: number): void {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError(`The size must be a whole number above zero, and it is ${size}`)
  }
}

/** Joins lists by position. The short ones are filled with `undefined`. */
export function zip<const Lists extends readonly (readonly unknown[])[]>(
  ...lists: Lists
): { -readonly [K in keyof Lists]: Lists[K][number] | undefined }[] {
  const length = lists.reduce((longest, list) => Math.max(longest, list.length), 0)
  return Array.from({ length }, (_, i) => lists.map((list) => list[i])) as {
    -readonly [K in keyof Lists]: Lists[K][number] | undefined
  }[]
}

/** Undoes `zip`: turns a list of rows into a list of columns. */
export function unzip<T extends readonly unknown[]>(
  rows: readonly T[],
): { -readonly [K in keyof T]: T[K][] } {
  return zip(...rows) as unknown as { -readonly [K in keyof T]: T[K][] }
}

/** Moves the items to the right, and those that fall off come back on the left. */
export function rotate<T>(list: readonly T[], positions: number): T[] {
  const cut = list.length > 0 ? positions % list.length : 0
  return [...list.slice(-cut), ...list.slice(0, -cut)].slice(0, list.length)
}

/** Returns a copy with two items in each other's place. */
export function swap<T>(list: readonly T[], a: number, b: number): T[] {
  const copy = [...list]
  if (a in list && b in list) [copy[a], copy[b]] = [copy[b] as T, copy[a] as T]
  return copy
}

/** Returns a copy with an item in another position. */
export function move<T>(list: readonly T[], from: number, to: number): T[] {
  return from in list ? insert(removeAt(list, from), to, list[from] as T) : [...list]
}

/** Returns a copy with items added at a position. */
export function insert<T>(list: readonly T[], index: number, ...items: readonly T[]): T[] {
  return list.toSpliced(index, 0, ...items)
}

/** Returns a copy without the items at a position. */
export function removeAt<T>(list: readonly T[], index: number, count = 1): T[] {
  return list.toSpliced(index, count)
}

/** Returns the items in random order. Pass `random` to make it repeatable. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  return randomSample(list, list.length, random)
}

/** Takes up to `size` items at random, each one once. */
export function randomSample<T>(
  list: readonly T[],
  size: number,
  random: () => number = Math.random,
): T[] {
  // Fisher-Yates, stopped as soon as it has enough.
  const copy = [...list]
  const end = Math.min(Math.max(0, size), copy.length)
  for (let i = 0; i < end; i++) {
    const j = i + Math.floor(random() * (copy.length - i))
    ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
  }
  return copy.slice(0, end)
}
