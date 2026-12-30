#!/usr/bin/env node
"use strict";
const { TABLE, encode, decode, timingUnits, durationSeconds } = require("./src/morse");

const HELP = `morse-code-translator-cli — encode/decode International Morse code

Usage:
  node index.js encode "HELLO WORLD"     text  -> Morse
  node index.js decode ".... . .-.. .-.. ---"   Morse -> text
  node index.js chart                    print the reference chart
  echo "SOS" | node index.js encode -    read from stdin

Options:
  --json          machine-readable output (includes timing)
  --wpm <n>       transmission speed for timing (default 20)
  --strict        fail on unknown characters/sequences instead of "?"
  --help          show this help

Word gaps in Morse are written as " / ".`;

function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data.trim()));
  });
}

async function main(argv) {
  const args = [...argv];
  const flags = { json: false, strict: false, wpm: 20 };
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--json") flags.json = true;
    else if (a === "--strict") flags.strict = true;
    else if (a === "--wpm") flags.wpm = Number(args[++i]);
    else if (a === "--help" || a === "-h") { console.log(HELP); return 0; }
    else positional.push(a);
  }
  const [command, ...rest] = positional;

  if (command === "chart") {
    const entries = Object.entries(TABLE);
    for (let i = 0; i < entries.length; i += 4) {
      console.log(entries.slice(i, i + 4)
        .map(([ch, code]) => `${ch}  ${code.padEnd(8)}`).join(""));
    }
    return 0;
  }
  if (command !== "encode" && command !== "decode") {
    console.error(HELP);
    return 2;
  }
  let input = rest.join(" ");
  if (input === "-" || input === "") input = await readStdin();
  if (!input) { console.error("error: nothing to translate"); return 2; }

  try {
    const output = command === "encode"
      ? encode(input, { strict: flags.strict })
      : decode(input, { strict: flags.strict });
    const morse = command === "encode" ? output : input;
    const timing = {
      units: timingUnits(morse),
      wpm: flags.wpm,
      seconds: Number(durationSeconds(morse, flags.wpm).toFixed(2)),
    };
    if (flags.json) {
      console.log(JSON.stringify({ command, input, output, timing }, null, 2));
    } else {
      console.log(output);
      console.error(`(${timing.units} units · ~${timing.seconds}s at ${timing.wpm} WPM)`);
    }
    return 0;
  } catch (err) {
    console.error(`error: ${err.message}`);
    return 2;
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
module.exports = { main };
