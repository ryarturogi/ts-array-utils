import { expectTypeOf, it } from 'vitest'
import { countBy, groupBy, max, partition, sum, unzip, zip } from '../src/index.ts'

const pets: { id: number; kind: 'cat' | 'dog' }[] = []

it('follows the type of the items', () => {
  expectTypeOf(groupBy(pets, 'kind').cat).toEqualTypeOf<typeof pets | undefined>()
  expectTypeOf(countBy(pets, 'kind')).toEqualTypeOf<Partial<Record<'cat' | 'dog', number>>>()
  expectTypeOf(max(pets, 'id')).toEqualTypeOf<(typeof pets)[number] | undefined>()
  expectTypeOf(zip([1], ['a'])).toExtend<[number | undefined, string | undefined][]>()
  expectTypeOf(unzip([] as [number, string][])).toEqualTypeOf<[number[], string[]]>()
  const [words, rest] = partition([] as (string | number)[], (item) => typeof item === 'string')
  expectTypeOf(words).toEqualTypeOf<string[]>()
  expectTypeOf(rest).toEqualTypeOf<number[]>()
})

it('rejects a property that is not a number', () => {
  sum(pets, 'id')
  // @ts-expect-error: `kind` is text
  sum(pets, 'kind')
  // @ts-expect-error: a list of text needs a function
  sum(['1'])
})
