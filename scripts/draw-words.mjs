#!/usr/bin/env node
// Draws the Arabic words of this website as outlines, from Lalezar (SIL Open Font License),
// each cut at the ONE join that is lengthened. The website puts a drawn stroke between the two
// parts (src/site/Word.tsx), so the stroke is a real shape and never a row of tatweel characters.
//
//   npm install --no-save fontkit && node scripts/draw-words.mjs      → src/words.json
//
// How a word is cut (DESIGN.md, "How each join is made"):
//   - only between two letters that join: never after ا د ذ ر ز و, which do not join to the left;
//   - never between ل and ا, which are one obligatory form (لا);
//   - once in a word, near its end (صحون and سلطات after their first letter: DESIGN.md says why).
// The letter on each side is shaped next to a zero-width joiner, so the font gives its joined form.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const font = fontkit.openSync(path.join(root, 'node_modules/@fontsource/lalezar/files/lalezar-arabic-400-normal.woff'));
// Before the stroke, after the stroke: in reading order (right to left on the page).
const WORDS = [
  ['شاورم', 'ا'], ['فلاف', 'ل'], ['كشي', 'دة'],
  ['لح', 'م'], ['دج', 'اج'], ['مشكّ', 'ل'], ['على كيف', 'ك'],
  ['سندويش', 'ات'], ['ص', 'حون'], ['للعائل', 'ة'], ['مقب', 'لات'], ['س', 'لطات'], ['صلص', 'ات'], ['حلوي', 'ات'], ['مشروب', 'ات'],
];
const ZWJ = '\u200d';
const cannotJoinLeft = /[اأإآدذرزوؤىةء]\u0651?$/;

function part(text) {
  const run = font.layout(text, undefined, 'arab', 'ar', 'rtl');
  let x = 0; let d = ''; const box = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    if (!g.codePoints.every((c) => c === 0x200d)) {
      for (const c of g.path.commands) {
        d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[c.command]
          + c.args.map((v, k) => +(k % 2 ? -(v + p.yOffset) : v + x + p.xOffset).toFixed(1)).join(' ');
      }
      const b = g.bbox;
      if (b.maxX > b.minX) {
        box.minX = Math.min(box.minX, b.minX + x + p.xOffset); box.maxX = Math.max(box.maxX, b.maxX + x + p.xOffset);
        box.minY = Math.min(box.minY, b.minY + p.yOffset); box.maxY = Math.max(box.maxY, b.maxY + p.yOffset);
      }
    }
    x += p.xAdvance;
  });
  return { d, adv: x, ...box };
}

const out = {};
for (const [before, after] of WORDS) {
  if (cannotJoinLeft.test(before)) throw new Error(`${before} does not join to the left: no stroke can follow it`);
  if (/ل\u0651?$/.test(before) && /^ا/.test(after)) throw new Error(`${before}${after}: ل and ا are one form`);
  out[before + after] = { right: part(before + ZWJ), left: part(ZWJ + after) };
}
fs.writeFileSync(path.join(root, 'src', 'words.json'), `${JSON.stringify(out)}\n`);
console.log(`Wrote src/words.json: ${Object.keys(out).join('، ')}`);
