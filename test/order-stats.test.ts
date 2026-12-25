import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  isSorted,
  max,
  mean,
  median,
  min,
  mode,
  sort,
  standardDeviation,
  sum,
  variance,
} from '../src/index.ts'

const people = [
  { name: 'Óscar', age: 9 },
  { name: 'ana', age: 10 },
  { name: 'Zoe', age: 9 },
]
const names = (list: { name: string }[]) => list.map((person) => person.name)

describe('sort', () => {
  it('sorts numbers by size, also inside objects', () => {
    expect(sort([10, 9, 1])).toEqual([1, 9, 10])
    expect(sort(people, 'desc', 'age')[0]?.age).toBe(10)
    expect(sort([{ n: 10 }, { n: 9 }], 'asc', 'n')).toEqual([{ n: 9 }, { n: 10 }])
  })
  it('sorts text by the alphabet', () => {
    expect(names(sort(people, 'asc', 'name'))).toEqual(['ana', 'Óscar', 'Zoe'])
  })
  it('breaks ties with the next key', () => {
    expect(names(sort(people, 'asc', 'age', (person) => person.name))).toEqual([
      'Óscar',
      'Zoe',
      'ana',
    ])
  })
  it('puts what is missing last in both directions', () => {
    const list = [undefined, 2, null, 1, Number.NaN]
    expect(sort(list).slice(0, 2)).toEqual([1, 2])
    expect(sort(list, 'desc').slice(0, 2)).toEqual([2, 1])
  })
  it('sorts dates and leaves the list alone', () => {
    const list = [new Date(2), new Date(1)]
    expect(sort(list).map(Number)).toEqual([1, 2])
    expect(list.map(Number)).toEqual([2, 1])
  })
  it('always gives a sorted list with the same items', () => {
    fc.assert(
      fc.property(fc.array(fc.double()), fc.constantFrom('asc', 'desc'), (list, direction) => {
        const sorted = sort(list, direction)
        expect(isSorted(sorted, direction)).toBe(true)
        expect(sorted).toHaveLength(list.length)
      }),
    )
  })
})

describe('isSorted', () => {
  it('uses the same order as sort', () => {
    expect(isSorted([1, 1, 2])).toBe(true)
    expect(isSorted([1, 2], 'desc')).toBe(false)
    expect(isSorted(people, 'asc', 'age')).toBe(false)
    expect(isSorted([])).toBe(true)
  })
})

describe('min and max', () => {
  it('work with numbers, text and properties', () => {
    expect([min([3, 1, 2]), max([3, 1, 2])]).toEqual([1, 3])
    expect([min(['b', 'a']), max(['b', 'a'])]).toEqual(['a', 'b'])
    expect(max(people, 'age')).toBe(people[1])
    expect([min([]), max([])]).toEqual([undefined, undefined])
  })
  it('take very long lists', () => {
    expect(max(Array.from({ length: 200_000 }, (_, i) => i))).toBe(199_999)
  })
})

describe('statistics', () => {
  it('adds without rounding errors', () => {
    expect(sum([0.1, 0.2, 0.3])).toBe(0.6)
    expect(sum([1, 1e100, 1, -1e100])).toBe(2)
    expect(sum([1, Number.POSITIVE_INFINITY])).toBe(Number.POSITIVE_INFINITY)
    expect(sum(people, 'age')).toBe(28)
    expect(sum([])).toBe(0)
  })
  it('refuses text instead of joining it', () => {
    // @ts-expect-error: a form gives text, and it has to be converted first
    expect(() => sum([1, '2'])).toThrow('Expected a number and got string')
  })
  it('summarizes numbers', () => {
    const list = [2, 4, 4, 4, 5, 5, 7, 9]
    expect(mean(list)).toBe(5)
    expect(median(list)).toBe(4.5)
    expect(median([10, 9, 1])).toBe(9)
    expect(variance(list)).toBe(4)
    expect(standardDeviation(list)).toBe(2)
    expect(mode(list)).toBe(4)
  })
  it('reads a property', () => {
    expect(mean(people, (person) => person.age + 1)).toBeCloseTo(10.333)
    expect(median(people, 'age')).toBe(9)
    expect(variance(people, 'age')).toBeCloseTo(0.222)
    expect(standardDeviation(people, 'age')).toBeCloseTo(0.471)
  })
  it('has no answer for an empty list', () => {
    const all = [mean([]), median([]), mode([]), variance([]), standardDeviation([])]
    expect(all.every((value) => value === undefined)).toBe(true)
  })
})
