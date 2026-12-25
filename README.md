# ts-array-utilities

Array utilities for TypeScript: sorting, groups, sets, statistics and random samples. Nothing you pass in is changed.

[![npm](https://img.shields.io/npm/v/ts-array-utilities)](https://www.npmjs.com/package/ts-array-utilities) [![CI](https://github.com/ryarturogi/ts-array-utils/actions/workflows/ci.yml/badge.svg)](https://github.com/ryarturogi/ts-array-utils/actions/workflows/ci.yml)

```sh
npm install ts-array-utilities
```

```ts
import { groupBy, median, sort, sum } from 'ts-array-utilities'

const people = [
  { name: 'Ana', team: 'web', age: 31 },
  { name: 'Luis', team: 'data', age: 27 },
  { name: 'Eva', team: 'web', age: 27 },
]

sort(people, 'asc', 'age', 'name').map((person) => person.name) // => ['Eva', 'Luis', 'Ana']

Object.keys(groupBy(people, 'team')) // => ['web', 'data']

median(people, 'age') // => 27

sum([0.1, 0.2, 0.3]) // => 0.6
```

- **Exact types.** `groupBy(people, 'team').web` is `Person[] | undefined`, and `sum(people, 'name')` does not compile.
- **No mutation.** Every function returns a new array.
- **One way to read an item.** Wherever you see `by`, pass a property name or a function.
- **No dependencies.** Import one function and your bundler drops the rest.

It needs Node 22.12 or later, or any current browser. It is an ES module, and `require()` works too on those versions of Node.

## Functions

### Order

| Function                            | What it does                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `sort(list, direction?, ...by)`     | Numbers and dates by size, text by the alphabet. Each key breaks the ties of the one before. |
| `isSorted(list, direction?, ...by)` | Whether the list already has that order.                                                     |
| `min(list, by?)` / `max(list, by?)` | The item with the smallest or largest value.                                                 |

`null`, `undefined` and `NaN` go last in both directions.

### Groups

| Function                       | What it does                                          |
| ------------------------------ | ----------------------------------------------------- |
| `groupBy(list, by)`            | Lists the items under each value.                     |
| `countBy(list, by)`            | Counts the items for each value.                      |
| `keyBy(list, by)`              | Files each item under its value.                      |
| `partition(list, test)`        | Splits the list in two: those that pass and the rest. |
| `countOccurrences(list, item)` | Counts one item.                                      |

### Sets

| Function                       | What it does                                        |
| ------------------------------ | --------------------------------------------------- |
| `distinct(list, by?)`          | Drops repeated items.                               |
| `union(a, b, by?)`             | The different items of both lists.                  |
| `intersection(a, b, by?)`      | The items of `a` that are in `b`.                   |
| `difference(a, b, by?)`        | The items of `a` that are not in `b`.               |
| `isEqual(a, b)`                | Whether both have the same items in the same order. |
| `findSequence(list, sequence)` | Where a run of items starts, or `-1`.               |

```ts
import { difference, distinct } from 'ts-array-utilities'

distinct([{ id: 1 }, { id: 2 }, { id: 1 }], 'id') // => [{ id: 1 }, { id: 2 }]

difference(['a', 'b', 'c'], ['b']) // => ['a', 'c']
```

### Statistics

`sum`, `mean`, `median`, `variance` and `standardDeviation` take a list of numbers, or any list and a `by`. `mode` takes any list. Except for `sum`, they return `undefined` for an empty list, so an empty report is never a `0`. Variance and deviation are those of the whole population.

### Shape

| Function                                                          | What it does                                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| `chunk(list, size)`                                               | Cuts the list into pieces.                                       |
| `windows(list, size)`                                             | Every run of neighbors, for moving averages.                     |
| `zip(...lists)` / `unzip(rows)`                                   | Joins lists by position, and undoes it.                          |
| `rotate(list, positions)`                                         | Moves items to the right, or to the left with a negative number. |
| `swap(list, a, b)` / `move(list, from, to)`                       | Changes the position of items.                                   |
| `insert(list, index, ...items)` / `removeAt(list, index, count?)` | Adds or removes items.                                           |

```ts
import { chunk, mean, windows } from 'ts-array-utilities'

chunk([1, 2, 3, 4, 5], 2) // => [[1, 2], [3, 4], [5]]

windows([10, 20, 60], 2).map((pair) => mean(pair)) // => [15, 40]
```

### Chance

`shuffle(list, random?)` and `randomSample(list, size, random?)` give every item the same chance, and a sample never repeats one. Pass your own `random` for a result you can repeat. They are not for passwords or anything secret.

## Coming from version 3

Version 4 fixes how `sort` orders numbers inside objects, and no longer changes the lists you pass in. [MIGRATION.md](MIGRATION.md) lists every change with its replacement.

## Contributing

`pnpm install`, then `pnpm check` runs what CI runs: lint, types, tests at 100% coverage and a check of the package. The examples on this page are tests as well.

## License

[MIT](LICENSE)
