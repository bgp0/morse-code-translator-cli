"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { encode, decode, timingUnits, durationSeconds } = require("../src/morse");

test("encodes SOS", () => assert.equal(encode("SOS"), "... --- ..."));
test("encodes words with slash gap", () =>
  assert.equal(encode("HELLO WORLD"), ".... . .-.. .-.. --- / .-- --- .-. .-.. -.."));
test("is case-insensitive and trims space", () =>
  assert.equal(encode("  sos  "), "... --- ..."));
test("encodes digits and punctuation", () =>
  assert.equal(encode("2026!"), "..--- ----- ..--- -.... / -.-.--".replace(" / ", " ")));
test("decodes back to text", () =>
  assert.equal(decode(".... . .-.. .-.. --- / .-- --- .-. .-.. -.."), "HELLO WORLD"));
test("round-trips a sentence", () => {
  const text = "THE QUICK BROWN FOX 123";
  assert.equal(decode(encode(text)), text);
});
test("unknown characters become ? by default", () =>
  assert.equal(encode("A~B"), ".- ? -..."));
test("strict mode throws on unknown character", () =>
  assert.throws(() => encode("A~B", { strict: true }), /no Morse code/));
test("strict mode throws on unknown sequence", () =>
  assert.throws(() => decode("......", { strict: true }), /unknown Morse/));
test("timing units for SOS", () => {
  // S=5 units incl. inner gaps, letter gap 3, O=11, gap 3, S=5 -> 27
  assert.equal(timingUnits("... --- ..."), 27);
});
test("word gap adds 7 units", () =>
  assert.equal(timingUnits(". / ."), 1 + 7 + 1));
test("duration uses PARIS standard (1200/WPM ms per unit)", () => {
  assert.equal(durationSeconds("... --- ...", 20), 27 * 60 / 1000);
  assert.throws(() => durationSeconds(".", 0), /positive/);
});
