# Changelog

## 0.4.1 - 2026-12-13

### Highlights

**Better screen reader feedback.** On the website and in the Chrome extension, each conversion is now announced as "Result:" followed by the value from a dedicated status region. The announcement is cleared whenever an error replaces the result.

**Consistent share previews.** On the GitHub Pages site, the link-preview title now matches the page title and names all five unit types: _orbit — length, mass, temperature, volume & speed converter_. The extension popup's title comes from the same source.

**Safer site builds.** The web build now checks the project's repository setting and stops with a clear explanation if it isn't a valid GitHub repository. Broken footer, canonical or license links can no longer ship. Values filled into the page head are escaped for where they appear.

### Behind the scenes

New tests check that the README's CLI and SDK examples match what the tools actually print. Another test makes sure the converter's empty result area stays hidden after stylesheet edits. The npm packages have no user-facing changes in this release.

## 0.4.0 - 2026-12-13

### Highlights

The web converter, which runs on GitHub Pages and as the Chrome extension popup, now offers all five dimensions that orbit's core, SDK and `orbit` CLI convert: length, mass, temperature, volume and speed.

### Exact conversions

Length, mass and volume units now convert by an exact ratio, so a result such as 1 mi to in is exactly 63360.

### One validation rule everywhere

Core now has a single rule, `parseDecimal`, which raises `InvalidValueError`, and the SDK, CLI and web page all use it.

- **What is accepted:** plain decimal numbers, with an optional sign, fractional part and exponent.
- **What is rejected:** hex (`0x10`), `NaN`, `Infinity`, values that overflow (`1e999`) and empty input.
- **The message:** each surface uses the same wording, for example _Invalid value "1,5": expected a decimal number_.

### CLI

**Usage errors are reworded.** The CLI writes its own messages instead of Node's raw argument-parser text:

- `Unknown option "--frobnicate"`
- `Option "--precision" needs a value.`
- `Option "--json" does not take a value.`

**Changes worth knowing:**

- A negative value that overflows, such as `-1e999`, is now reported as an invalid value rather than an unknown option.
- Exit code 2 now also covers a result too large to represent.
- `--help` documents both of these.

### Web converter

**Five dimensions.** The page and the extension popup now offer all five dimensions.

**Errors stand alone.** When a conversion fails, the Result box is hidden.

**Search and sharing.** The page has a fuller title and description, a canonical link, structured data, and Open Graph and Twitter card tags with a preview image.

**Footer.** The footer is styled, and its Source, Report an issue, Changelog and Docs links point at the project's current repository.

### Project and docs

**README.** The root README now says what orbit is and links to the live demo. It adds a screenshot, instructions to install from source, and CLI and SDK examples. The CLI and SDK READMEs document speed units, the new exit-code case and the validation error, and the web README names all five dimensions.

**Package manifests.** The manifests no longer point at a localhost registry or an old repository, and every package can run its own tests with `pnpm --filter <pkg> test`.

**Pull request checks.** A new checks workflow runs format, lint, typecheck and tests on every pull request and on every push to `main`.

## 0.3.0 - 2026-11-22

### CLI: fixed decimal places

The `orbit` CLI has a new `--places <n>` option. It prints the result with exactly `n` decimal places, from 0 to 6, padded with zeros: `orbit 100 mi km --places 4` prints `160.9344`, and `orbit 1 km m --places 2` prints `1000.00`. It can't be combined with `--precision`. That combination, or an out-of-range or non-integer value, is a usage error and exits with code 1. The option appears in `orbit --help` with an example.

With `--json`, `--places` adds a `formatted` string field holding the zero-padded text, and the numeric `result` stays as it is. JSON output without `--places` is unchanged.

With `--places`, a result of magnitude 1e21 or more prints in exponent form (`orbit 1e22 m m --places 2` prints `1e+22`), the same as the web converter's Decimal places control. In JSON mode, `formatted` holds the same string. Results that can't be represented, such as Infinity, still exit with code 2.

The web app and the Chrome extension have no user-facing changes in this release.

## 0.2.0 - 2026-11-21

### Highlights

#### Optional precision rounding for `convert()`

`convert()` takes an optional fourth argument, `options`, whose `precision` field rounds the result to that many decimal places. The new `ConvertOptions` type is exported alongside `convert`. Rounding goes half away from zero on the decimal digits: `1.005` rounds to `1.01`, `2.5` to `3` and `-2.5` to `-3`. A negative value that rounds to nothing returns `0`, not `-0`. Rounding covers every conversion path, including temperatures and same-unit conversions.

`precision` must be an integer from 0 to 100, and any other value throws a `RangeError`. Unknown units, mismatched dimensions and temperatures below absolute zero still raise their usual errors first. Values of 2^53 or more, and non-finite values, pass through unchanged.

### Unchanged

Calls without `options`, or with `{}`, return exactly what they did before. The web app and the Chrome extension run on the same conversion engine. Their interfaces don't change in this release, and their results stay the same.

### 0.2.0-rc.5

#### Highlights: speed conversion

Orbit adds a fifth dimension, speed, alongside length, mass, temperature and volume. It supports kilometres per hour (`km/h`), miles per hour (`mph`), metres per second (`m/s`) and knots (`kn`).

##### Exact results

The core library computes speed conversions exactly, so you get precise answers before any rounding. `1 kn` gives exactly `1.852` km/h, `1 mph` gives exactly `1.609344` km/h, and `3.6 km/h` gives exactly `1` m/s. `100 km/h` gives `62.1371` mph at the default precision.

##### Aliases

Unit names accept common spellings, in any letter case: `kmh`/`kph`, `mi/h`, `mps`, and `kt`/`knot`/`knots`. `ms` is not accepted, so it can't be mistaken for milliseconds. Converting a speed to a unit of another dimension throws `IncompatibleDimensionError`.

##### SDK

In `@orbit/sdk`, `Dimension` now includes `"speed"`. `listUnits("speed")` and `listUnitSymbols("speed")` return `["km/h", "mph", "m/s", "kn"]`, and `listUnits()` lists the speed units after volume. If your TypeScript code switches exhaustively over `Dimension`, it now needs a `"speed"` case.

##### CLI

In `@orbit/cli`, `orbit 100 kmh mph` prints `62.1371`, and `--json` works for speed too. `orbit --list speed` lists the speed units with their aliases. If you pass an unknown dimension to `--list`, the error names all five dimensions. The help text and README include the new examples.

##### Web app and extension

The web app on GitHub Pages and the Chrome extension both use the same conversion engine, which now handles speed.

### 0.2.0-rc.4

#### Highlights

##### Orbit Unit Converter: a clearer name for the Chrome extension

The Chrome extension used to appear as just "orbit". Its display name is now **Orbit Unit Converter**, so you can tell what it does from the Chrome toolbar and its Web Store listing.

##### Both the page and the popup show the extension's name

The converter page on GitHub Pages and the extension popup now each have a footer showing the extension's name. Both read it from the extension's manifest, so the website and the extension always show the same name.

##### `listUnitSymbols(dimension)` in `@orbit/sdk`

The SDK now exports `listUnitSymbols(dimension)`, which returns a dimension's unit symbols directly. It's useful for unit pickers, input checks and help text. `listUnits` hasn't changed, so the CLI and existing code keep working without any edits.

### 0.2.0-rc.3

#### Highlights

##### Structured JSON output for the CLI

`orbit` now takes a `--json` flag, so scripts can read conversion results without scraping text. Each conversion prints one compact object to stdout, such as `{"value":5,"from":"km","to":"mi","result":3.10686}`. `result` is rounded to `--precision`. A failure prints `{"error":"<message>"}` to stderr instead, and JSON output never uses colour.

#### Unchanged

Without `--json`, the CLI prints exactly what it did before: the bare number and a newline. Exit codes stay the same: `0` for success, `1` for usage errors and `2` for conversion errors. `--help` and `--list` still print plain text, so existing scripts need no changes.

This release changes only the CLI package on npm. The SDK, the web converter on GitHub Pages and the Chrome extension have no changes.

### 0.2.0-rc.2

#### Highlights: volume conversion

Orbit now converts volume. It supports **litre** (`L`), **millilitre** (`mL`) and **US gallon** (`gal`), with exact conversion factors: one US gallon is exactly 3.785411784 litres.

##### SDK

`@orbit/sdk` handles volume through the `convert` call you already use, with no change to the API. `convert(1, 'gal', 'L')` returns `3.785411784`.

##### CLI

The `orbit` CLI converts between the new units, for example `orbit 1 gal l --precision 10` prints `3.785411784`. The units appear in `--list` and `--help`. Default precision and output format are unchanged, so existing scripts keep working.

##### Web converter and extension

The web converter (GitHub Pages and the Chrome extension) is unchanged. Volume was kept out of it on purpose, so it still shows only length and mass.

### 0.2.0-rc.1

#### Highlights

**Temperature conversion arrives in the SDK and CLI.** `@orbit/sdk` now converts exactly between celsius, fahrenheit and kelvin. Temperature scales need an offset as well as a scale factor, and the shared core now supports that. `convert(100, "°C", "°F")` returns `212`, and `listUnits("temperature")` lists `°C`, `°F` and `K`. From the terminal, `orbit 100 c f` prints `212`, with `c`, `f` and `k` working like any other unit.

#### Changed

**Readings below absolute zero are rejected.** A temperature strictly below absolute zero in its own unit (below -273.15 °C, below -459.67 °F or below 0 K) is now an error. Exactly absolute zero is still valid. The SDK throws the new `BelowAbsoluteZeroError`, which carries `value`, `unit` and `absoluteZero`. The CLI uses its existing conversion-error exit code `2` for this case, and its other exit codes are unchanged.

#### Unchanged

**Existing conversions and the web converter.** Every length and mass conversion returns exactly the same result as before. The web converter on GitHub Pages and the Chrome extension run on the updated core, but their unit list is pinned. Temperature does not appear there yet, and both work exactly as they did.

## 0.1.1 - 2026-11-15

### Highlights

This release makes the SDK and CLI packages ready to publish to npm.

### Fixed

The `@orbit/sdk` and CLI tarballs now include their compiled `dist/` output. An earlier attempt to publish `@orbit/sdk@0.1.0` failed because the tarball had no `dist/` folder: nothing built it during `pnpm pack`. Each package now builds its own `dist/` as part of packing, so a fresh clone produces a complete, installable tarball.

### Improved

The pre-publish tarball check now starts with no `dist/` folder on disk and fails if any entry point the manifest declares is missing from the tarball. Before, it passed only because an earlier build had left `dist/` in place. A package that would install without its code is now caught before it reaches the registry.

## 0.1.0 - 2026-11-15

### Highlights

This is orbit's first release: one length and mass conversion engine, available four ways. Use it as a TypeScript library, as a command-line tool, as a web page, or as a Chrome extension.

### New

**A verified conversion core.** Every orbit product reads its units, conversion logic and error rules from one engine, checked by golden tests. All four products give the same answers.

**`@orbit/sdk` on npm.** Call `convert(value, from, to)` from TypeScript. The engine ships inside the package, and the packed tarball is installed in a clean location outside the workspace to check that it works on its own.

**`@orbit/cli` on npm.** `orbit 5 km mi` prints only the number, so you can pipe it into other tools. `--precision` sets decimal places and `--list` shows every supported unit. Exit codes are `0` for success, `1` for a usage error and `2` for a conversion error.

**A live web converter.** Results update as you type, and the URL keeps the value and both units, so any link reproduces the conversion. It is the first screen in the Orbit design system's Instrument theme. Each release on `main` publishes it to GitHub Pages; `dev` and pull requests never do.

**A Chrome extension.** The same converter runs as a toolbar popup with the same code and styling. The build produces a zip ready for Chrome Web Store review.

### Improved

The web converter's dev server now starts on the port given in the `PORT` environment variable. Before, it ignored `PORT` and always started on 5173.
