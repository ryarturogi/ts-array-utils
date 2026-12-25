# From version 3 to version 4

## Check these first

- **`sort` by a number inside an object was wrong.** Version 3 compared the numbers as text, so 10 came before 9. If you worked around it, remove the workaround.
- **`chunk` with a size of `0` never ended.** It ran until the program was out of memory. Version 4 throws a `RangeError`.
- **Use the result.** `swap`, `move` and `insert` used to change your list and return nothing. Now they return a new list and leave yours alone.

## What works differently

| In version 3                                                           | In version 4                                                                                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `sort`, `median` and `randomSample` could reorder or repeat your items | They work on a copy, and a sample takes each item once                                                                    |
| `sort(list, 'asc', 'age')` took one key                                | It takes several, and functions                                                                                           |
| `isSorted(list, compare, direction, key)`                              | `isSorted(list, direction, ...by)`                                                                                        |
| `min` and `max` failed with very long lists and with text              | They take both                                                                                                            |
| `sum` skipped text and added nested lists                              | It adds numbers. For anything else, pass a function                                                                       |
| `sum([0.1, 0.2, 0.3])` gave `0.6000000000000001`                       | It gives `0.6`                                                                                                            |
| `mean([])` and `median([])` gave `NaN`, and `variance([])` gave `0`    | They give `undefined`                                                                                                     |
| `variance(list)` read objects and nested lists                         | Pass a key, a function or `list.flat()`                                                                                   |
| `distinct` compared objects by their JSON and turned dates into text   | It keeps the items. For JSON, `distinct(list, (item) => JSON.stringify(item))`. For nested lists, `distinct(list.flat())` |
| `groupBy` failed with a group called `constructor`                     | Any name works                                                                                                            |
| `rotate` ignored negative numbers                                      | It moves to the left                                                                                                      |
| `require('ts-array-utilities')` on any Node                            | Needs Node 22.12 or later                                                                                                 |

## What to use instead

Version 4 drops the functions that JavaScript already has and the ones that were repeated.

| Removed                                                      | Use                                                                        |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `filter`, `transform`, `merge`                               | `list.filter`, `list.map`, `[...a, ...b]`                                  |
| `findFirst`, `findLast`                                      | `list.find`, `list.findLast`                                               |
| `flatten`                                                    | `list.flat(Infinity)`                                                      |
| `flip`                                                       | `list.toReversed()`                                                        |
| `fill`, `reverseFill`                                        | `list.fill(value)`                                                         |
| `average`                                                    | `mean`                                                                     |
| `uniqueElements`, `removeDuplicates`                         | `distinct`                                                                 |
| `remove(list, index, count)`, which returned what it removed | `removeAt(list, index, count)` returns what is left                        |
| `remove(list, test)`                                         | `removeAt(list, list.findIndex(test))`, after checking that it is not `-1` |
| `includes(list, item)`, which looked inside nested lists     | `list.flat(Infinity).includes(item)`                                       |
| `deepSearch(list, pattern)`                                  | `findSequence(list, pattern)`                                              |
| `range(list)`                                                | `[min(list), max(list)]`                                                   |
| `mirror(list)`                                               | `[...list, ...list.toReversed()]`                                          |
| `pad(list, value, n)`                                        | `[...Array(n).fill(value), ...list, ...Array(n).fill(value)]`              |
| `repeat(list, n)`                                            | `Array.from({ length: n }, () => list).flat()`                             |
