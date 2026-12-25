import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  chunk,
  countBy,
  countOccurrences,
  difference,
  distinct,
  findSequence,
  groupBy,
  insert,
  intersection,
  isEqual,
  keyBy,
  move,
  partition,
  randomSample,
  removeAt,
  rotate,
  shuffle,
  swap,
  union,
  unzip,
  windows,
  zip,
} from '../src/index.ts'

const pets = [
  { id: 1, kind: 'cat' },
  { id: 2, kind: 'dog' },
  { id: 3, kind: 'cat' },
] as const

describe('groups', () => {
  it('groups, counts and files by property or function', () => {
    expect(groupBy(pets, 'kind')).toEqual({ cat: [pets[0], pets[2]], dog: [pets[1]] })
    expect(countBy(pets, (pet) => pet.kind)).toEqual({ cat: 2, dog: 1 })
    expect(keyBy(pets, 'id')[2]).toBe(pets[1])
  })
  it('takes names that every object already has', () => {
    const groups = groupBy(['constructor', '__proto__'], (name) => name)
    expect(Object.keys(groups)).toEqual(['constructor', '__proto__'])
  })
  it('splits in two', () => {
    expect(partition([1, 2, 3], (n) => n > 1)).toEqual([[2, 3], [1]])
  })
  it('counts one item', () => {
    expect(countOccurrences([1, Number.NaN, 1, Number.NaN], Number.NaN)).toBe(2)
    expect(countOccurrences([0, -0], 0)).toBe(2)
  })
})

describe('sets', () => {
  it('drops repeated items', () => {
    expect(distinct([1, 2, 1, Number.NaN, Number.NaN])).toEqual([1, 2, Number.NaN])
    expect(distinct(pets, 'kind')).toEqual([pets[0], pets[1]])
  })
  it('combines lists', () => {
    expect(union([1, 2], [2, 3])).toEqual([1, 2, 3])
    expect(intersection([1, 2, 2], [2, 3])).toEqual([2, 2])
    expect(difference([1, 2], [2, 3])).toEqual([1])
    expect(difference<{ id: number }>(pets, [{ id: 1 }], 'id')).toEqual([pets[1], pets[2]])
  })
  it('compares and finds in order', () => {
    expect(isEqual([1, Number.NaN], [1, Number.NaN])).toBe(true)
    expect(isEqual([0], [-0])).toBe(true)
    expect(isEqual([1], [1, 2])).toBe(false)
    expect(isEqual([undefined], [1])).toBe(false)
    expect(findSequence([1, 1, 2, 3], [1, 2])).toBe(1)
    expect(findSequence([1, 2], [2, 3])).toBe(-1)
    expect(findSequence([1], [])).toBe(0)
  })
})

describe('shape', () => {
  it('cuts into pieces that make the list again', () => {
    expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]])
    fc.assert(
      fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 9 }), (list, size) => {
        expect(chunk(list, size).flat()).toEqual(list)
      }),
    )
  })
  it('gives every run of neighbors', () => {
    expect(windows([1, 2, 3], 2)).toEqual([
      [1, 2],
      [2, 3],
    ])
    expect(windows([1], 2)).toEqual([])
  })
  it.each([0, -1, 1.5, Number.NaN])('rejects the size %s', (size) => {
    expect(() => chunk([1], size)).toThrow(RangeError)
    expect(() => windows([1], size)).toThrow(RangeError)
  })
  it('zips and unzips', () => {
    expect(zip([1, 2], ['a'])).toEqual([
      [1, 'a'],
      [2, undefined],
    ])
    expect(
      unzip([
        [1, 'a'],
        [2, 'b'],
      ]),
    ).toEqual([
      [1, 2],
      ['a', 'b'],
    ])
    expect([zip(), unzip([])]).toEqual([[], []])
  })
  it('rotates both ways', () => {
    expect(rotate([1, 2, 3], 1)).toEqual([3, 1, 2])
    expect(rotate([1, 2, 3], -1)).toEqual([2, 3, 1])
    expect(rotate([1, 2, 3], 3)).toEqual([1, 2, 3])
    expect(rotate([], 1)).toEqual([])
    fc.assert(
      fc.property(fc.array(fc.integer()), fc.integer({ min: -50, max: 50 }), (list, n) => {
        expect(rotate(rotate(list, n), -n)).toEqual(list)
      }),
    )
  })
  it('moves, swaps, adds and removes in a copy', () => {
    const list = Object.freeze(['a', 'b', 'c'])
    expect(swap(list, 0, 2)).toEqual(['c', 'b', 'a'])
    expect(move(list, 0, 2)).toEqual(['b', 'c', 'a'])
    expect(insert(list, 1, 'x', 'y')).toEqual(['a', 'x', 'y', 'b', 'c'])
    expect(removeAt(list, 1)).toEqual(['a', 'c'])
    expect(removeAt(list, 0, 2)).toEqual(['c'])
  })
  it('ignores a position outside of the list', () => {
    expect(swap(['a'], 0, 5)).toEqual(['a'])
    expect(swap(['a'], 5, 0)).toEqual(['a'])
    expect(move(['a'], 5, 0)).toEqual(['a'])
  })
})

describe('chance', () => {
  it('shuffles a copy, and repeats when random does', () => {
    expect(shuffle([1, 2, 3], () => 0.99)).toEqual([3, 1, 2])
    fc.assert(
      fc.property(fc.array(fc.integer()), (list) => {
        expect(shuffle(list).sort()).toEqual([...list].sort())
      }),
    )
  })
  it('takes each item once', () => {
    fc.assert(
      fc.property(fc.uniqueArray(fc.integer()), fc.integer({ min: -2, max: 20 }), (list, size) => {
        const sample = randomSample(list, size)
        expect(new Set(sample).size).toBe(sample.length)
        expect(sample).toHaveLength(Math.min(Math.max(0, size), list.length))
      }),
    )
  })
  it('gives every position the same chance', () => {
    const wins = [0, 0, 0]
    for (let i = 0; i < 30_000; i++) (wins[shuffle([0, 1, 2])[0] as number] as number)++
    for (const count of wins) expect(Math.abs(count - 10_000)).toBeLessThan(600)
  })
})
