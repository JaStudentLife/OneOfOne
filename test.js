// Checks the math inside index.html. Run with: node test.js
// Every verdict is compared with a second set of definitions written a different way on purpose.
const fs = require('fs'), path = require('path');
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const logic = page.slice(page.indexOf('/* ---------- Game logic'), page.indexOf('/* ---------- End of game logic'));
const G = new Function(logic + '; return { KINDS, OPENERS, code, sentence, isTrue, proof, define, CROWD, EVERYONE, meet, size, inCrowd, shortest };')();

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

const slots = page.match(/const SLOTS = \[([\s\S]*?)\]\.map/)[1].match(/'[^']+'/g).map(s => s.slice(1, -1).split(' ').map(Number)), daily = slots.flat();
check(slots.length === 5, 'there should be five daily lists');
check(daily.every(n => Number.isInteger(n) && n >= 1 && n <= 1000), 'a daily number is out of range');
check(new Set(daily).size === daily.length, 'a daily number is listed twice');

console.log(`${checks.toLocaleString('en-US')} checks, ${failures} failures. Numbers by statements needed: ${JSON.stringify(lengths)}`);
process.exit(failures ? 1 : 0);
