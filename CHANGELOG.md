# Changelog

This project follows [Semantic Versioning](https://semver.org).

## [4.0.0] - 2026-12-25

[MIGRATION.md](MIGRATION.md) explains each change with its replacement.

### Security

- `chunk` with a size of `0` no longer runs until the program is out of memory.

### Added

- `sort` and `isSorted` take several keys, and functions.
- `union`, `keyBy`, `windows`, `removeAt` and `findSequence`.
- A property name or a function wherever a value is read, with exact types.

### Changed

- No function changes the list it receives.
- Statistics of an empty list are `undefined`.
- The package is an ES module and needs Node 22.12 or later.

### Removed

- 19 functions that JavaScript already has or that were repeated.

### Fixed

- `sort` orders numbers inside objects by size, not as text.
- `randomSample` takes each item once.
- `sum` corrects rounding errors.
- `min` and `max` take very long lists and text.

## [3.7.3] - 2023-01-31

- Last release of version 3.
