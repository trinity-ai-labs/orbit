# orbit

Convert units in length, mass, temperature, volume and speed, from a TypeScript SDK, a command line or a web page. Conversions are exact (1 mi to in is 63360), and input is strictly validated: a value that is not a plain decimal number is rejected, never guessed at.

The repository holds four packages, all built on one verified core:

- `@orbit/core`: the units, conversion and error types.
- `@orbit/sdk`: the TypeScript SDK, which re-exports core.
- `@orbit/cli`: the `orbit` command.
- `@orbit/web`: the converter web page, also shipped as a Chrome extension popup.

## Live demo

Try the converter at <https://trinity-ai-labs.github.io/orbit/>.

![The orbit web converter showing 1 mi converted to 63360 in](docs/screenshot.png)

## Install from source

Node.js 22 or newer (`.nvmrc`) and pnpm are required.

```sh
git clone https://github.com/trinity-ai-labs/orbit.git
cd orbit
pnpm install
pnpm build
```

Run the web converter locally with `pnpm --filter @orbit/web dev`. It listens on port 5173; set `PORT` to use another.

Run the CLI from the build:

```sh
node apps/cli/dist/bin.js 1 mi in
```

## CLI examples

`orbit <value> <from> <to>` prints the converted value. Units are given by symbol, name or alias.

```console
$ orbit 1 mi in
63360
$ orbit 12 in cm --precision 3
30.5
$ orbit 100 mi km --places 4
160.9344
$ orbit 100 c f
212
$ orbit --json 1 mi in
{"value":1,"from":"mi","to":"in","result":63360}
$ orbit --list speed
speed
  km/h  kilometre per hour  (kmh, kph)
  mph  mile per hour  (mi/h)
  m/s  metre per second  (mps)
  kn  knot  (kt, knot, knots)
```

`--precision` sets significant digits (1 to 21), `--places` sets zero-padded decimal places (0 to 6), and the two cannot be combined. Run `orbit --help` for everything.

## SDK examples

```ts
import {
  convert,
  listUnits,
  parseDecimal,
  InvalidValueError,
} from "@orbit/sdk";

convert(1, "mi", "in"); // 63360

// `precision` is a number of decimal places
convert(1, "gal", "l", { precision: 10 }); // 3.785411784

listUnits("speed");
// [
//   { symbol: "km/h", name: "kilometre per hour", dimension: "speed",
//     factor: 0.2777777777777778, offset: 0, aliases: ["kmh", "kph"] },
//   ... mph, m/s and kn, trimmed here
// ]

try {
  parseDecimal("1,5");
} catch (e) {
  if (e instanceof InvalidValueError) {
    console.log(e.message); // Invalid value "1,5": expected a decimal number
  }
}
```

## Gate

Node.js 22 (`.nvmrc`) and pnpm. After `pnpm install`:

- `pnpm test`: Vitest, run once
- `pnpm typecheck`: `tsc --noEmit` in every package
- `pnpm lint`: ESLint
- `pnpm format:check`: Prettier check (`pnpm format` writes)
- `pnpm build`: builds every package that has a `build` script

Each package also has its own tests: `pnpm --filter <pkg> test`.

## Deployment

The web converter deploys to GitHub Pages on every push to `main` through `.github/workflows/pages.yml`. The repository's Pages source (Settings → Pages) must be set to **GitHub Actions**.

## License

MIT
