# Changelog

## 0.7.1 - 2026-12-13

### Highlights

**Better screen reader feedback.** On the website and in the Chrome extension, each conversion is now announced as "Result:" followed by the value from a dedicated status region. The announcement is cleared whenever an error replaces the result.

**Consistent share previews.** On the GitHub Pages site, the link-preview title now matches the page title and names all five unit types: _orbit — length, mass, temperature, volume & speed converter_. The extension popup's title comes from the same source.

**Safer site builds.** The web build now checks the project's repository setting and stops with a clear explanation if it isn't a valid GitHub repository. Broken footer, canonical or license links can no longer ship. Values filled into the page head are escaped for where they appear.

### Behind the scenes

New tests check that the README's CLI and SDK examples match what the tools actually print. Another test makes sure the converter's empty result area stays hidden after stylesheet edits. The npm packages have no user-facing changes in this release.

## 0.7.0 - 2026-12-13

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

## 0.6.0 - 2026-11-22

### Highlights

#### Docs link in the web footer

The footer of the web converter on the GitHub Pages site has a new **Docs** link. It opens the project README on GitHub (`github.com/LorenzoWynberg/orbit#readme`) and comes last, after **CLI on npm**, **Source on GitHub**, **Report an issue** and **Changelog**.

### Fixed

#### Corrected changelog entries

The changelog entries for 0.5.3 (the **Changelog** link) and 0.5.2 (the **Report an issue** link) said these links were also in the Chrome extension's footer. The extension's footer has never had links; it shows only the extension name. Both entries now say the links are in the footer of the GitHub Pages site only.

### Unchanged

The npm packages `@orbit/cli` and `@orbit/sdk` have no changes in this release.

## 0.5.3 - 2026-11-22

### Highlights

#### Changelog link in the web footer

The web converter's footer on the GitHub Pages site now has a **Changelog** link. It opens the project's GitHub releases page (`github.com/LorenzoWynberg/orbit/releases`), so you can see each version's release history without leaving the footer. It is the last link in the footer, after the existing **CLI on npm**, **Source on GitHub** and **Report an issue** links.

The npm packages (`@orbit/cli` and `@orbit/sdk`) have no changes in this release.

## 0.5.2 - 2026-11-22

### Highlights

#### Report an issue from the footer

The web converter's footer on the GitHub Pages site has a new **Report an issue** link. It opens the project's GitHub issue tracker at `github.com/LorenzoWynberg/orbit/issues`, so you can report a bug or request a feature without searching the repository. The link comes after the existing **Source on GitHub** and **CLI on npm** links, which work as before.

The npm packages (`@orbit/cli` and `@orbit/sdk`) are unchanged in this release.

## 0.5.1 - 2026-11-22

### Highlights

#### Source on GitHub link in the web footer

The web converter's footer now has a **Source on GitHub** link to the project repository at [github.com/LorenzoWynberg/orbit](https://github.com/LorenzoWynberg/orbit). It appears right after the existing **CLI on npm** link. The link shows on the GitHub Pages site only.

#### Unchanged

The npm packages (`@orbit/cli` and `@orbit/sdk`) and the Chrome extension's own footer have no user-facing changes in this release.

## 0.5.0 - 2026-11-22

### Highlights

#### A link to the CLI from the web converter

The footer of the GitHub Pages converter now has a **CLI on npm** link that goes to the `@orbit/cli` package page on npm (https://www.npmjs.com/package/@orbit/cli). If you use orbit in the browser, you can now find the command-line version in one click.

#### Unchanged elsewhere

The Chrome extension looks the same as before. Its footer still shows only the extension line, because the link appears only on the website. The npm packages (`@orbit/cli` and `@orbit/sdk`) did not change in this release.

## 0.4.0 - 2026-11-22

### Highlights

#### Conversion formula on the web converter (GitHub Pages, Chrome Web Store)

The converter now shows the unit factor behind each conversion in a muted line under the result, such as `1 mi = 1.609344 km`. You can check the result and reuse the factor elsewhere.

The factor always describes one unit, whatever value you type. It shows up to six decimal places with trailing zeros dropped (`1 km = 0.621371 mi`, `1 km = 1000 m`). Very small factors keep six significant digits (`1 nm = 1e-12 km`).

The formula follows unit changes and the swap button, and it ignores the **Decimal places** setting. It is hidden when the value is empty, isn't a number, or the units measure different things. It returns on the next successful conversion.

#### npm packages

No user-facing changes to the command-line tool or the SDK.

## 0.3.0 - 2026-11-22

### Highlights

#### Decimal places control in the converter

The converter has a new **Decimal places** control, on the GitHub Pages site and in the Chrome extension popup. Pick a value from 0 to 6 and the result is rounded to that many places and padded with zeros: 100 mi in km reads `161` at 0 places, `160.9344` at 4 and `160.934400` at 6. The default, **No rounding**, keeps the current formatting, so 100 mi still converts to `160.934` km.

#### Decimal places carry over in shared links

The chosen number of decimal places is saved in the page link as a `precision` parameter, so a shared link opens with the same rounding. Switching back to **No rounding** removes the parameter. A link with a value outside 0–6 opens with No rounding, and no error is shown.

The npm packages have no user-facing changes in this release.

## 0.2.0 - 2026-11-21

### Highlights

**Packages are checked the way you'll use them.** A new `check:pack` script packs `@orbit/sdk` and `@orbit/cli`, installs both into a clean project outside the repository and runs them. If either tarball is wrong, the check fails.

**Speed and JSON output are covered.** The check confirms that the installed SDK converts speed correctly from both ESM and CommonJS, for example `convert(36, "km/h", "m/s")` → `10` and `convert(1, "kn", "km/h")` → `1.852`. It also confirms that `listUnits("speed")` returns `km/h`, `kn`, `m/s` and `mph`. For the installed `orbit` command:

- `orbit 100 kmh mph --json` returns `62.1371`.
- A bad conversion exits with code 2 and writes the error to stderr: as a JSON `error` object with `--json`, or as a plain message without it.

**Tighter packaging.** The CLI pack check now fails if the CLI tarball contains source, script or test files, if `workspace:` dependency references leak into the CLI manifest, or if the CLI's `@orbit/sdk` dependency doesn't match the SDK version being packed.

### Changed

The npm descriptions for both packages now list length, mass, temperature, volume and speed.

This release has no changes for the web app (GitHub Pages and Chrome Web Store).

### 0.2.0-rc.1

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

## 0.1.1 - 2026-11-15

### Highlights

#### Your last-used units are remembered

The web converter and the Chrome extension popup now remember the last From/To unit pair you used and open on it next time. Before this release, both reset to km → mi every time they opened. That was most annoying in the extension popup, which had no way to keep your choice between openings.

The pair is saved in your browser's local storage on your own device. A shared link that specifies units still takes precedence in the web converter. If storage is unavailable or the saved pair is no longer valid, both fall back to the km → mi default and work as before.

**Affects:** GitHub Pages (web converter), Chrome Web Store (extension).

### 0.1.1-rc.3

#### Highlights

##### Case-insensitive unit names everywhere

Spelled-out unit names now match regardless of case in the SDK, the CLI, the web converter and the Chrome extension. Typing `Litre`, `GALLONS` or `Kilometer` used to fail with `UnknownUnitError`, and now it resolves to the right unit. The fix is in the shared unit tables, so every surface behaves the same way.

##### Symbols stay exact-case on purpose

Case-insensitive matching applies only to aliases of four or more characters. Symbols and short aliases like `ml`, `c` and `lbs` still need the exact case. This keeps apart units that differ only by capitalization, such as `mm`/`Mm` (millimetre/megametre) and `mg`/`Mg` (milligram/megagram).

##### Compatibility

Nothing breaks. Every input that resolved before resolves to the same unit now. The only change is that spelled-out names in a different case now work where they used to fail.

### 0.1.1-rc.2

#### Highlights: volume conversion

Orbit now converts volume. It supports **litre** (`L`), **millilitre** (`mL`) and **US gallon** (`gal`), with exact conversion factors: one US gallon is exactly 3.785411784 litres.

##### SDK

`@orbit/sdk` handles volume through the `convert` call you already use, with no change to the API. `convert(1, 'gal', 'L')` returns `3.785411784`.

##### CLI

The `orbit` CLI converts between the new units, for example `orbit 1 gal l --precision 10` prints `3.785411784`. The units appear in `--list` and `--help`. Default precision and output format are unchanged, so existing scripts keep working.

##### Web converter and extension

The web converter (GitHub Pages and the Chrome extension) is unchanged. Volume was kept out of it on purpose, so it still shows only length and mass.

### 0.1.1-rc.1

#### Highlights

**Temperature conversion arrives in the SDK and CLI.** `@orbit/sdk` now converts exactly between celsius, fahrenheit and kelvin. Temperature scales need an offset as well as a scale factor, and the shared core now supports that. `convert(100, "°C", "°F")` returns `212`, and `listUnits("temperature")` lists `°C`, `°F` and `K`. From the terminal, `orbit 100 c f` prints `212`, with `c`, `f` and `k` working like any other unit.

#### Changed

**Readings below absolute zero are rejected.** A temperature strictly below absolute zero in its own unit (below -273.15 °C, below -459.67 °F or below 0 K) is now an error. Exactly absolute zero is still valid. The SDK throws the new `BelowAbsoluteZeroError`, which carries `value`, `unit` and `absoluteZero`. The CLI uses its existing conversion-error exit code `2` for this case, and its other exit codes are unchanged.

#### Unchanged

**Existing conversions and the web converter.** Every length and mass conversion returns exactly the same result as before. The web converter on GitHub Pages and the Chrome extension run on the updated core, but their unit list is pinned. Temperature does not appear there yet, and both work exactly as they did.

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
