// Checks the math inside index.html. Run with: node test.js
// Every verdict is compared with a second set of definitions written a different way on purpose.
const fs = require('fs'), path = require('path');
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const logic = page.slice(page.indexOf('/* ---------- Game logic'), page.indexOf('/* ---------- End of game logic'));
const G = new Function(logic + '; return { KINDS, OPENERS, code, sentence, isTrue, proof, define, CROWD, EVERYONE, meet, size, inCrowd, shortest, SLOTS, deal, worth, CARDS, cardOf, crownLimit, crownAfter, reward };')();

let checks = 0, failures = 0;
const check = (ok, message) => { checks++; if (!ok && failures++ < 20) console.log('FAIL', message); };

const second = {
  prime: n => { let d = 0; for (let i = 1; i <= n; i++) if (n % i === 0) d++; return d === 2; },
  square: n => { for (let i = 1; i <= n; i++) if (i * i === n) return true; return false; },
  cube: n => { for (let i = 1; i <= n; i++) if (i * i * i === n) return true; return false; },
  triangular: n => { let s = 0; for (let i = 1; s < n; i++) s += i; return s === n; },
  'power of 2': n => (n & (n - 1)) === 0,
  Fibonacci: n => { let a = 1, b = 1; while (b < n) [a, b] = [b, a + b]; return b === n; },
  palindrome: n => { let r = 0, m = n; while (m) { r = r * 10 + m % 10; m = Math.floor(m / 10); } return r === n; },
  climber: n => { let last = 10; while (n) { const d = n % 10; if (d >= last) return false; last = d; n = Math.floor(n / 10); } return true; },
};
const turned = {
  is: n => n,
  'backwards is': n => { let r = 0; while (n) { r = r * 10 + n % 10; n = Math.floor(n / 10); } return r; },
  'digits add to': n => { let s = 0; while (n) { s += n % 10; n = Math.floor(n / 10); } return s; },
  '1 more than': n => n - 1, '1 less than': n => n + 1, '2 more than': n => n - 2, '2 less than': n => n + 2,
};

// Works out one side of an equation found in a proof, such as "1 + 2 + ... + 44" or "2^4 x 3^2 x 5" in superscripts.
const SUP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079';
function value(side) {
  side = side.replace(/,/g, '').trim();
  if (side.includes('...')) { const last = +side.split('+').pop(); return last * (last + 1) / 2; }
  side = side.replace(/\u00d7/g, '*').replace(/\u2212/g, '-').replace(new RegExp(`(\\d+)([${SUP}]+)`, 'g'), (_, base, up) => `(${base}**${[...up].map(c => SUP.indexOf(c)).join('')})`);
  return /^[\d\s+*()-]+$/.test(side) ? new Function(`return ${side}`)() : NaN;
}

for (let n = 1; n <= 1000; n++) G.OPENERS.forEach((opener, o) => G.KINDS.forEach((kind, k) => {
  const v = turned[opener.key](n), test = kind.mult ? x => x % kind.mult === 0 : second[kind.key], want = v > 0 && test(v);
  const yes = G.code(o, k, false), no = G.code(o, k, true), said = G.sentence(n, yes), proof = G.proof(n, yes);
  check(G.isTrue(n, yes) === want, `"${said}" should be ${want}`);
  check(G.isTrue(n, no) === !want, `the "not" version of "${said}" should be ${!want}`);
  check(!!G.inCrowd(G.CROWD[yes], n) === want, `"${said}" puts ${n} in the wrong crowd`);
  check(!/undefined|NaN|Infinity/.test(proof), `broken proof: ${proof}`);
  for (const part of proof.split(/, and |, so /)) if (part.includes('=')) { const [a, b] = part.split('='); check(value(a) === value(b), `bad arithmetic: ${proof}`); }
  const gap = proof.match(/jump from ([\d,]+) to ([\d,]+)/);
  if (gap) {
    const [low, high] = [gap[1], gap[2]].map(x => +x.replace(/,/g, '')); let clear = low < v && v < high && test(low) && test(high);
    for (let x = low + 1; x < high; x++) if (test(x)) clear = false;
    check(clear, `wrong gap: ${proof}`);
  }
}));

const lengths = {};
for (let n = 1; n <= 1000; n++) {
  const best = G.shortest(n), crowd = best.reduce((all, c) => G.meet(all, G.CROWD[c]), G.EVERYONE);
  check(best.every(c => G.isTrue(n, c)), `the shortest definition of ${n} says something false`);
  check(G.size(crowd) === 1 && G.inCrowd(crowd, n) === 1, `the shortest definition of ${n} fits other numbers too`);
  check(best.length <= 4, `${n} needs ${best.length} statements`);
  lengths[best.length] = (lengths[best.length] || 0) + 1;
}

// The five numbers dealt: one from each list, at random, with nothing you have just seen or already have.
const pool = G.SLOTS.flat();
check(G.SLOTS.length === 5, 'there should be five lists of numbers');
check(pool.every(n => Number.isInteger(n) && n >= 1 && n <= 1000), 'a listed number is out of range');
check(new Set(pool).size === pool.length, 'a number is listed twice');
G.SLOTS.forEach((slot, s) => {
  const dealt = slot.map((_, i) => G.deal({}, [], () => (i + .5) / slot.length)[s]);
  check(new Set(dealt).size === slot.length && dealt.every(n => slot.includes(n)), `list ${s + 1} does not give every number an equal chance`);
  const last = G.SLOTS.map(x => x[7]), next = slot.map((_, i) => G.deal({}, last, () => i / slot.length)[s]);
  check(!next.includes(slot[7]), `list ${s + 1} can deal the same number twice running`);
  const have = Object.fromEntries(slot.filter((_, i) => i !== 3).map(n => [n, {}]));
  check(G.deal(have)[s] === slot[3], `list ${s + 1} should deal the one number you do not have`);
  check(slot.includes(G.deal(Object.fromEntries(slot.map(n => [n, {}])))[s]), `list ${s + 1} runs dry once you have every number`);
});
const deals = Array.from({ length: 2000 }, () => G.deal({}).join());
check(new Set(deals).size === deals.length, 'two of 2,000 deals came out the same');

// Rewards: 3 stamps for perfect, 2 for one off, 1 for getting there, and only once for each number.
const bare = { n: 0, slip: false, best: 0 }, on = { n: 2, slip: false, best: 5 };
for (let n = 1; n <= 1000; n++) {
  const best = G.shortest(n).length;
  check([0, 1, 2, 9].every((over, i) => G.reward(n, best + over, undefined, bare).pay === [3, 2, 1, 1][i]), `${n} pays the wrong number of stamps`);
  check(G.crownLimit(n) >= 3 && G.crownLimit(n) <= 5, `the page has no word for the crown limit of ${n}`);
  const again = G.reward(n, best, { k: best + 1 }, on), worse = G.reward(n, best + 4, { k: best }, on);
  check(again.pay === 1 && worse.pay === 0 && !again.bonus && again.crown === on && worse.crown === on, `repeating ${n} should pay only for beating your best and leave the crown alone`);
}

// The crown: counts up, slips on a miss, comes back with a hit, goes on the second miss in a row, and remembers the best run.
let crown = bare; const story = [];
for (const hit of [0, 1, 1, 0, 1, 0, 0, 0, 1]) { crown = G.crownAfter(crown, !!hit); story.push(crown.n + (crown.slip ? '~' : '')); }
check(story.join(' ') === '0 1 2 2~ 3 3~ 0 0 1' && crown.best === 3, `the crown went ${story.join(' ')}, best ${crown.best}`);
check(G.reward(8, 2, undefined, on).bonus === 1 && G.reward(8, 2, undefined, bare).bonus === 0, 'only keeping a crown earns the extra stamp');

// Stamp cards: always a next goal, one new look at a time, and a look for every card.
const total = G.CARDS.reduce((a, b) => a + b, 0);
for (let t = 0; t <= total + 5; t++) {
  const c = G.cardOf(t), most = t ? 4 : 3;
  check(t < total ? c.have < c.need && c.looks <= G.CARDS.length : !c.need && c.looks === G.CARDS.length + 1, `the card is wrong at ${t} stamps`);
  check(G.cardOf(t + most).looks - c.looks <= 1, `one win at ${t} stamps would unlock two looks`);
}
const looks = page.slice(page.indexOf('const LOOKS = ['), page.indexOf('function wear(')).match(/\{ name: '/g).length;
check(looks === G.CARDS.length + 1, `${looks} looks for ${G.CARDS.length} cards`);

console.log(`${checks.toLocaleString('en-US')} checks, ${failures} failures. Numbers by statements needed: ${JSON.stringify(lengths)}`);
process.exit(failures ? 1 : 0);
