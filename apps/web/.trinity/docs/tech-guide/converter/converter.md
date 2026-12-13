# Converter

`src/converter.ts` exports `mountConverter(doc)`, which wires the form in `index.html` (ids `converter`, `value`, `from`, `to`, `swap`, `converter-error`, `result`). `src/main.ts` calls it.

- Unit selects are filled from `listUnits()` of `@orbit/core`, grouped by dimension in `optgroup`s. `src/converter.ts` lists every dimension core converts in `WEB_DIMENSIONS` (length, mass, temperature, volume, speed).
- Every `input`/`change` event re-renders the result with `convert()` and formats it with `formatResult` (`src/format.ts`).
- The value is parsed with core's `parseDecimal`, so hex, `NaN`, `Infinity` and other non-decimals show the `InvalidValueError` message; `IncompatibleDimensionError`, `BelowAbsoluteZeroError` and `UnknownUnitError` messages show inline, with `aria-invalid` and `aria-describedby` on the offending fields. An empty value or any error hides the whole Result box and the formula.
- URL state: `value`, `from` and `to` query parameters are written with `history.replaceState` (the hash is kept) and restored on load. Defaults are `1`, `km`, `mi`.
- Restore accepts canonical unit symbols only. An unknown unit falls back to its default and is reported inline until the next user event.
- Decimal places: the `precision` select (id `precision`) offers "No rounding" (empty value) and 0–6. With a number chosen, the page calls `convert(..., { precision })` and prints the result with `formatFixed` (`src/format.ts`, `toFixed`, zero-padded, e.g. `1.500`). With "No rounding" it calls `convert` without options and uses `formatResult`. Values of 1e21 and above print in exponent notation, as `toFixed` does.
- The `precision` query parameter is written only when a number is chosen. On load it is accepted only if it matches `0`–`6`; anything else falls back to "No rounding".
- Formula line: `<p id="formula" class="formula" hidden>` under the result shows `1 <from> = <factor> <to>`, e.g. `1 mi = 1.609344 km`. The factor is `convert(1, from, to)` formatted by `formatFactor` (`src/format.ts`): rounded to six decimals with trailing zeros dropped, and a factor that would round to 0 keeps six significant digits. It ignores the `precision` select. It is cleared and hidden on an empty value and on any error, and shown again on the next successful conversion.
- The swap button exchanges the two units.
- Unit memory: `src/unit-memory.ts` keeps the last unit pair in `localStorage` under `orbit:web:units` as `{"from":"lb","to":"kg"}`. It is written on a `from`/`to` change and on swap, never on value input and never on load. No `chrome.storage` or manifest permission is used.
- On load, a query that has `from` or `to` wins and storage is not read. Otherwise the stored pair is used only if both symbols are offered and share a dimension; anything else (missing, bad JSON, unknown or mixed units) falls back silently to `km`/`mi` with no inline error. Storage that throws on read or write is ignored.
