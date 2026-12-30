"use strict";
/* International Morse code (ITU) for letters, digits and common punctuation. */

const TABLE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.",
  H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.",
  O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-",
  V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....",
  6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-",
  '"': ".-..-.", $: "...-..-", "@": ".--.-.",
};
const REVERSE = Object.fromEntries(
  Object.entries(TABLE).map(([ch, code]) => [code, ch])
);

function encode(text, { strict = false } = {}) {
  const words = String(text).toUpperCase().trim().split(/\s+/).filter(Boolean);
  return words
    .map((word) =>
      [...word]
        .map((ch) => {
          if (TABLE[ch]) return TABLE[ch];
          if (strict) throw new Error(`no Morse code for character: ${ch}`);
          return "?";
        })
        .join(" ")
    )
    .join(" / ");
}

function decode(morse, { strict = false } = {}) {
  const words = String(morse).trim().split(/\s*\/\s*|\s{3,}/).filter(Boolean);
  return words
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((code) => {
          if (REVERSE[code]) return REVERSE[code];
          if (strict) throw new Error(`unknown Morse sequence: ${code}`);
          return "?";
        })
        .join("")
    )
    .join(" ");
}

/* Transmission time in "units" (dot = 1). Standard timing: dash = 3,
   gap between symbols = 1, between letters = 3, between words = 7.
   Speed: PARIS standard — one unit = 1200 / WPM milliseconds. */
function timingUnits(morse) {
  const words = String(morse).trim().split(/\s*\/\s*/).filter(Boolean);
  let units = 0;
  words.forEach((word, wi) => {
    const letters = word.trim().split(/\s+/).filter(Boolean);
    letters.forEach((letter, li) => {
      [...letter].forEach((symbol, si) => {
        units += symbol === "-" ? 3 : 1;
        if (si < letter.length - 1) units += 1;
      });
      if (li < letters.length - 1) units += 3;
    });
    if (wi < words.length - 1) units += 7;
  });
  return units;
}

function durationSeconds(morse, wpm = 20) {
  if (!(wpm > 0)) throw new Error("wpm must be a positive number");
  return (timingUnits(morse) * 1200) / wpm / 1000;
}

module.exports = { TABLE, encode, decode, timingUnits, durationSeconds };
