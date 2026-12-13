# Tests

A test is committed only for an area where it must be right, for a failure that recurred after a hand check, or for one that is invisible and costly once it ships. Everything else is checked by hand and recorded in the hand-back. `trinity-app-test`, "Test policy", states the line in full.

The table below has one row per area. `must be right` names what in the area must never be wrong, `test type` the kind of test that guards it, `checked by hand` whether a person looks at it instead of a test, and `probe tool` the quick command that answers "does this act like it says?", or `none` with the reason. An area without a row has no test type yet, and its owner adds one before writing a test there.

A test command runs against the services the build declares in `.trinity/structure.json`, which Trinity brings up beforehand with their connection env (such as `DATABASE_URL`) set, so a test command never starts Docker itself. Starting the services is a separate script that a developer runs by hand (a script of its own, or part of the dev script) and a test command never chains. The integration suite is its own command that runs the suite and nothing else, and the build records it as `integration` in its gate config so the gates run it.

| area | must be right | test type | checked by hand | probe tool |
| --- | --- | --- | --- | --- |
| core conversion | documented exact pairs convert exactly (length, mass, volume, temperature, speed); length, mass and volume convert through reduced integer ratios, so integer inputs land on the nearest double, and a huge finite input that overflows `value * n` still converts | unit: Vitest table over pairs asserting toBe, plus an overflow case | no | pnpm exec vitest run packages/core |
| web footer | link hrefs derive from the manifest repository; link set and nav label | vitest + happy-dom unit (apps/web/src/footer.test.ts) | layout, wrap at 390px, centred row, dark mode, Tab focus ring | pnpm vitest run apps/web/src/footer.test.ts |
| input validation (core/SDK) | only plain decimal numbers reach conversion: hex, binary, `NaN`, `Infinity`, overflow (`1e999`) and non-numbers throw `InvalidValueError` with the exact message | unit: Vitest tables of accepted and rejected inputs asserting `InvalidValueError` | no | pnpm exec vitest run packages/core |
| CLI arguments and output | invalid values and unknown options print the CLI's own one-line message (no Node `ERR_PARSE_ARGS` text), exit 1, and `--json` errors are exactly `{"error":"..."}` | unit: Vitest through `main(argv, io)` asserting stdout, stderr and exit code | yes, run the CLI once and read the text | pnpm exec vitest run apps/cli |
