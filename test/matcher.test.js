// Run: node --test test/
const test = require("node:test");
const assert = require("node:assert");
const C = require("../src/keywords.js");
const M = require("../src/matcher.js");

const m = M.createMatcher(M.termsFrom(C, {}));

const BLOCK = [
  "Avengers: Doomsday is out!",
  "AVENGERS DOOMSDAY first reactions are in",
  "#AvengersDoomsday trending",
  "#DoomsdaySpoilers thread",
  "r/MarvelStudiosSpoilers",
  "Doctor Doom's final scene",
  "Dr. Doom wins",
  "RDJ's performance",
  "Robert Downey Jr. talks about it",
  "the MCU is back",
  "Thor dies?!",
  "Loki and Thor reunite",
  "That Wolverine cameo",
  "Post-credits scene explained: what it means for Doom",
  "X-Men cameo",
  "xmen",
  "Pedro Pascal as Reed",
  "Marvél",
  "Avengers5",
  "Shang‑Chi returns", // non-breaking hyphen
  "Reed dies?!",
  "Sue's sacrifice",
  "Reed and Doom",
  "Johnny returns in the end credits",
  "Kamala Khan cameo",
  "She-Hulk is back",
  "Star-Lord",
  "Rocket Raccoon and Groot",
  "Bruce Banner",
  "Jean Grey",
  "Vision and Wanda",
];

const KEEP = [
  "I made pizza tonight",
  "Michigan basketball wins again",
  "The weather is marvelous",
  "doom scrolling again lol",
  "Thor Heyerdahl biography",
  "Kon-Tiki review",
  "Studies show coffee is good",
  "Doomed to repeat history",
  "The new Taylor Swift album",
  "ghost town photos",
  "Sam and Ben went to the store",
  "Reed's birthday party was fun",
  "My vision board for 2027",
  "Lou Reed album",
  "Michigan Wolverines win",
];

for (const s of BLOCK) test(`blocks: ${s}`, () => assert.strictEqual(m.test(s), true));
for (const s of KEEP) test(`keeps: ${s}`, () => assert.strictEqual(m.test(s), false));

test("extra keywords from settings are blocked", () => {
  const m2 = M.createMatcher(M.termsFrom(C, { extraKeywords: ["kitten"] }));
  assert.strictEqual(m2.test("look at this kitten"), true);
});

test("test mode replaces the list", () => {
  const m3 = M.createMatcher(M.termsFrom(C, { testStrong: ["pizza"] }));
  assert.strictEqual(m3.test("pizza party"), true);
  assert.strictEqual(m3.test("Avengers Doomsday"), false);
});

test("expiry is local midnight Dec 22 2026", () => {
  const d = M.expiryDate(C);
  assert.strictEqual(d.getFullYear(), 2026);
  assert.strictEqual(d.getMonth(), 11);
  assert.strictEqual(d.getDate(), 22);
  assert.strictEqual(d.getHours(), 0);
});

test("host allow list matches subdomains", () => {
  assert.ok(M.hostAllowed("www.fandango.com", C.allowHosts));
  assert.ok(M.hostAllowed("mail.google.com", C.allowHosts));
  assert.ok(!M.hostAllowed("www.google.com", C.allowHosts));
  assert.ok(!M.hostAllowed("notfandango.com", C.allowHosts));
});
