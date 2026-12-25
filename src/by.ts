/** How to read a value from an item: the name of a property, or a function. */
export type By<T, R = unknown> =
  { [K in keyof T]-?: T[K] extends R ? K : never }[keyof T] | ((item: T) => R)

/** Turns a `By` into a function. Without one, the item is the value. */
export function reader<T, R>(by: By<T, R> | undefined): (item: T) => R {
  if (typeof by === 'function') return by as (item: T) => R
  if (by === undefined) return (item) => item as unknown as R
  return (item) => item[by as keyof T] as R
}
