// Where an Arabic word may be lengthened. A stroke (kashida) can only stand between two letters that
// join: never after ا د ذ ر ز و and their relatives, which do not reach to the left, and never between
// ل and ا, which are one form. One stroke in a word, as near its end as that allows.
const NO_LEFT = new Set([...'اأإآٱدذرزژوؤىةء']);
const ALEF = new Set([...'اأإآٱ']);
const isMark = (ch: string) => /\p{M}/u.test(ch);
const isLetter = (ch: string) => /\p{Script=Arabic}/u.test(ch) && /\p{L}/u.test(ch);
export const isArabic = (word: string) => /\p{Script=Arabic}/u.test(word);

/** The two parts of the word on either side of its stroke, in reading order; null when no join allows one. */
export function splitAt(word: string): [before: string, after: string] | null {
  const chars = [...word.normalize('NFC').replace(/\u0640/g, '')];
  for (let i = chars.length - 1; i > 0; i--) {
    if (!isLetter(chars[i]!) || chars[i] === 'ء') continue;
    let p = i - 1;
    while (p >= 0 && isMark(chars[p]!)) p--; // a shadda or a vowel belongs to the letter before it
    if (p < 0 || !isLetter(chars[p]!) || NO_LEFT.has(chars[p]!)) continue;
    if (chars[p] === 'ل' && ALEF.has(chars[i]!)) continue;
    return [chars.slice(0, i).join(''), chars.slice(i).join('')];
  }
  return null;
}
