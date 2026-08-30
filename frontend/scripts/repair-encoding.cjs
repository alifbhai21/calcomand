/**
 * Repairs files corrupted by a UTF-8 -> cp1252 -> UTF-8 double-encoding round trip.
 * Strategy: find runs of high-byte characters, reinterpret them as cp1252 bytes,
 * and decode as UTF-8. Runs that do not decode cleanly are left untouched.
 * Also strips UTF-8 BOMs.
 */
const fs = require('fs');
const path = require('path');

// cp1252 code point -> byte value (for bytes 0x80-0x9F); others are identity <=0xFF
const CP1252_SPECIAL = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F,
};

// Chars that legitimately appear in these sources and must never be touched
const WHITELIST = new Set(['\u00D7']); // × used verbatim in seoData formulas

function charToByte(cp) {
  if (cp <= 0x7F) return cp;
  if (cp <= 0xFF && !WHITELIST.has(cp)) return cp; // Latin-1 range
  if (CP1252_SPECIAL[cp] !== undefined) return CP1252_SPECIAL[cp];
  if (cp >= 0x81 && cp <= 0x9F) return cp; // control passthrough (undefined slots)
  return -1; // not representable -> abort this run
}

function repairText(text) {
  let out = text;
  if (out.charCodeAt(0) === 0xFEFF) out = out.slice(1);

  // Run of potentially-mangled chars (high bytes incl. cp1252 specials)
  return out.replace(/[^\x00-\x7F]+/g, (run) => {
    // Skip if the whole run is whitelisted legit content
    const cps = Array.from(run, (c) => c.codePointAt(0));
    if (cps.every((cp) => WHITELIST.has(cp))) return run;

    const bytes = [];
    for (const cp of cps) {
      const b = charToByte(cp);
      if (b === -1) return run; // unrepresentable -> leave run as-is
      bytes.push(b);
    }
    let decoded;
    try {
      decoded = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
    } catch {
      return run; // not valid UTF-8 -> leave as-is
    }
    // Sanity: decoded should contain at least one char outside Latin-1 OR differ
    if ([...decoded].every((c) => c.codePointAt(0) <= 0x7E)) return run;
    return decoded;
  });
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  ).filter((f) => /\.(tsx?|css|html)$/.test(f));
}

let fixed = 0;
for (const f of walk(path.join(__dirname, '..', 'src'))) {
  const before = fs.readFileSync(f, 'utf8');
  const after = repairText(before);
  if (after !== before) {
    fs.writeFileSync(f, after, 'utf8');
    fixed++;
    console.log('fixed:', path.relative(process.cwd(), f));
  }
}
console.log('Total repaired:', fixed);
