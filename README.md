# 📡 Morse Code Translator CLI

A zero-dependency Node.js CLI to encode and decode International Morse code (ITU) — letters, digits and common punctuation — with transmission timing (units and seconds at a given WPM) and a built-in reference chart.

## Features

- `encode` text → Morse and `decode` Morse → text, from arguments or stdin
- Full ITU table: A–Z, 0–9 and `. , ? ' ! / ( ) & : ; = + - _ " $ @`
- **Timing estimate** using standard spacing (dot 1, dash 3, letter gap 3, word gap 7 units) and the PARIS speed standard (one unit = 1200/WPM ms)
- `--json` machine-readable output, `--wpm <n>` for timing speed, `--strict` to fail on unknown characters instead of substituting `?`
- `chart` command prints the whole reference table

## Tech & design decisions

- Node.js standard library only; tests use the built-in `node:test` runner — nothing to install
- Translation logic lives in `src/morse.js` as pure functions (`encode`, `decode`, `timingUnits`, `durationSeconds`); `index.js` is a thin CLI shell, so the library can be `require()`d elsewhere
- Word gaps are written as ` / ` when encoding; decoding also accepts triple-space word gaps, matching common conventions
- Unknown input becomes `?` by default so one bad character never loses the whole message; `--strict` is there when correctness matters more

## Project structure

```
morse-code-translator-cli/
├── index.js          # CLI entry point
├── src/morse.js      # ITU table, encode/decode, timing
├── test/morse.test.js# node:test suite (12 tests)
├── package.json
└── LICENSE
```

## Getting started

Requires Node.js 18+. No dependencies.

```bash
node index.js encode "HELLO WORLD"
node index.js decode "... --- ..."
node index.js chart
node index.js --help
```

## Usage examples

Real output:

```
$ node index.js encode "HELLO WORLD"
.... . .-.. .-.. --- / .-- --- .-. .-.. -..
(111 units · ~6.66s at 20 WPM)

$ node index.js decode "... --- ..." --json
{
  "command": "decode",
  "input": "... --- ...",
  "output": "SOS",
  "timing": { "units": 27, "wpm": 20, "seconds": 1.62 }
}

$ echo "CQ DE BETA" | node index.js encode - --wpm 25
```

## Tests

```bash
npm test   # 12 tests, node:test
```

## Roadmap

- Audio playback of encoded messages (beeps via a tone generator)
- Prosigns (AR, SK, BT) and abbreviations
- Farnsworth timing for learner speeds

## License

MIT — see [LICENSE](LICENSE).
