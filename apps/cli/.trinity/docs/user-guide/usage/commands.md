# Using orbit

```
orbit <value> <from> <to> [--precision <n> | --places <n>] [--json]
orbit --list [length|mass|temperature|volume|speed]
orbit --version
orbit --help
```

```
$ orbit 5 km mi
3.10686
$ orbit 12 in cm --precision 3
30.5
$ orbit 100 c f
212
```

Temperature units (`c`, `f`, `k`) convert too; a value below absolute zero exits 2.

Volume units (`L`, `mL`, `gal`) convert too, e.g. `orbit 1 gal l --precision 10` prints `3.785411784`.

Speed units (`km/h`, `mph`, `m/s`, `kn`) convert too, e.g. `orbit 100 kmh mph`.

`--precision` takes 1 to 21 significant digits. `--places` takes 0 to 6 decimal places, zero-padded, and cannot be combined with `--precision`: `orbit 100 mi km --places 4` prints `160.9344`.

Errors: `UnknownUnitError`, `IncompatibleDimensionError` and `BelowAbsoluteZeroError` exit 2. `InvalidValueError` exits 1 with `Invalid value "<input>": expected a decimal number`. An unknown option exits 1 with `Unknown option "<option>". Run "orbit --help" for usage.`

Add `--json` for machine-readable output: `orbit 5 km mi --json` prints `{"value":5,"from":"km","to":"mi","result":3.10686}`; with `--places` the object also has `formatted`, the zero-padded string. Errors print `{"error":"..."}` on stderr with the same exit codes.

`orbit -v` or `orbit --version` prints the CLI's version (read from its `package.json`) and exits 0; with `--json` it prints `{"version":"..."}`. It takes precedence over `--help`.

Units are given by symbol, name or alias. Output is just the number, so it pipes cleanly. Exit codes: 0 success, 1 usage error, 2 conversion error (unknown unit, incompatible dimensions, below absolute zero, or a result too large to represent). Set `NO_COLOR` to disable colour in `--list` and error messages.
