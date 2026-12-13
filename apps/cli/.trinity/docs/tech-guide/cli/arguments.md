# Argument handling

`src/main.ts` exports `main(argv, io)`. It splits arguments, parses them with `node:util` `parseArgs` (strict), then converts with `convert` from `@orbit/sdk`.

- A negative number is lifted out before `parseArgs` (which would read it as an option), but only in the leading value slot. `km -5 mi` or `5 -3 km` is a usage error.
- `--precision`/`-p` takes an integer 1 to 21 (default 6); the result is rounded with `toPrecision` and printed as a plain number.
- `--list [length|mass|temperature|volume|speed]` prints units per dimension via `listUnits`.
- `--places <n>` takes an integer 0 to 6 and prints `toFixed(n)`. `Invalid places "x": expected an integer from 0 to 6.` and `--places cannot be combined with --precision.` are usage errors. `--places -1` is joined into `--places=-1` so the range error is the one reported.
- The value is parsed with `parseDecimal` from `@orbit/sdk`: only plain decimals (sign, fraction, exponent) are accepted; hex, binary, `Infinity`, `NaN` and the empty string are rejected with `InvalidValueError`, which maps to exit 1 without the help hint, with the message `Invalid value "<input>": expected a decimal number`.
- Node's `parseArgs` errors are reworded: `Unknown option "--x". Run "orbit --help" for usage.`, `Option "--precision" needs a value.`, `Option "--json" does not take a value.`, `Unexpected argument.`.
- `UsageError` maps to exit 1 with a hint to run `orbit --help`. `UnknownUnitError`, `IncompatibleDimensionError`, `BelowAbsoluteZeroError` and a non-finite result (for example `1e308 km mm`) map to exit 2. Other errors propagate to Node.
