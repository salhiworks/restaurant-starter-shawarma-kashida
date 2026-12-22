// An Arabic word as wide as the place it stands in. The word is cut at ONE join (lib/arabic.ts says
// where that is allowed) and a drawn stroke fills the room between its two parts. The letters are
// never stretched: only the stroke is, along its length.
//   - the words that ship are outlines from Lalezar, cut and shaped by scripts/draw-words.mjs;
//   - a word the owner types is set live in the same typeface, cut at the same kind of join;
//   - a word no join of which can be lengthened stands at the right, with a plain line beside it.
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import drawn from '../words.json';
import { isArabic, splitAt } from '../lib/arabic';
import { calm } from './ui';

interface Part { d: string; adv: number; minX: number; maxX: number; minY: number; maxY: number }
const WORDS = drawn as Record<string, { right: Part; left: Part }>;
const SAG = 34; // how far a long stroke hangs, in the same unit
const T = 186; // how thick Lalezar draws a join, in thousandths of an em
const n = (v: number) => +(v / 1000).toFixed(4);

/** The stroke, on a 1000-wide field that is stretched to the room there is. It sags as a reed pen lets it. */
const strokePath = (sag: number) => {
  const thin = sag / 2;
  return `M0 ${-T}C250 ${-T} 330 ${-T + sag + thin} 500 ${-T + sag + thin}S750 ${-T} 1000 ${-T}V0C750 0 670 ${sag} 500 ${sag}S250 0 0 0Z`;
};
export function Stroke({ sag = 34, className = '' }: { sag?: number; className?: string }) {
  return <svg className={`stroke ${className}`} viewBox={`0 ${-T} 1000 ${T + sag}`} preserveAspectRatio="none" aria-hidden="true"><path d={strokePath(sag)} /></svg>;
}

/** The room the two parts take, for a design that stands something on the stroke between them. */
export function measure(word: string | null): { r: number; l: number; t: number; b: number } {
  const w = word ? WORDS[word] : undefined;
  if (w) return { r: n(w.right.maxX), l: n(w.left.adv - w.left.minX), t: n(Math.max(w.right.maxY, w.left.maxY, T)), b: n(-Math.min(w.right.minY, w.left.minY, 0)) };
  if (!word) return { r: 0, l: 0, t: n(T), b: 0 };
  const cut = isArabic(word) ? splitAt(word) : null; // a word set live: about half an em for a letter
  return { r: (cut ? cut[0] : word).length * 0.52, l: cut ? cut[1].length * 0.6 : 0, t: 0.72, b: 0.4 };
}

const Outline = ({ part, side, top, height }: { part: Part; side: 'right' | 'left'; top: number; height: number }) => {
  const x = side === 'right' ? 0 : part.minX; const w = side === 'right' ? part.maxX : part.adv - part.minX;
  return <svg className={`letters letters--${side}`} viewBox={`${x} ${-top} ${w} ${height}`} style={{ width: `${n(w)}em` }} aria-hidden="true"><path d={part.d} /></svg>;
};

/**
 * `from` (0 to 1) draws the stroke from that share of its length to all of it, when the word appears
 * and whenever `beat` changes. Only transforms move; at rest, and with reduced motion, nothing does.
 */
export function Word({ word, sag: most = SAG, className = '', style, from, beat, ms = 900 }: { word: string; sag?: number; className?: string; style?: CSSProperties; from?: number; beat?: unknown; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A long stroke sags; a short one has no room to, and is drawn almost straight.
  const [sag, setSag] = useState(most);
  useLayoutEffect(() => {
    const k = ref.current?.querySelector<HTMLElement>('.k'); if (!k) return;
    const see = () => { const em = parseFloat(getComputedStyle(ref.current!).fontSize); const long = parseFloat(getComputedStyle(k).width) / em; if (long > 0) setSag(Math.min(most, Math.round(long * 19))); };
    see(); const o = new ResizeObserver(see); o.observe(k);
    return () => o.disconnect();
  }, [word, most]);
  useLayoutEffect(() => {
    const k = ref.current?.querySelector<HTMLElement>('.k'); const left = ref.current?.querySelector<HTMLElement>('.letters--left');
    if (from === undefined || !k || calm()) return;
    const o: KeyframeAnimationOptions = { duration: ms, easing: 'cubic-bezier(.2,.75,.15,1)', fill: 'backwards' };
    const w = k.getBoundingClientRect().width;
    const run = [k.animate([{ transform: `scaleX(${from})` }, { transform: 'none' }], o)];
    if (left) run.push(left.animate([{ transform: `translateX(${w * (1 - from)}px)` }, { transform: 'none' }], o));
    return () => run.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word, beat]);
  const w = WORDS[word];
  if (w) {
    const top = Math.max(w.right.maxY, w.left.maxY, T); const height = top - Math.min(w.right.minY, w.left.minY, -most);
    return (
      <span ref={ref} className={`word ${className}`} role="img" lang="ar" dir="rtl" aria-label={word} style={{ height: `${n(height)}em`, ...style }}>
        <Outline part={w.right} side="right" top={top} height={height} />
        <svg className="k" viewBox={`0 ${-top} 1000 ${height}`} preserveAspectRatio="none" aria-hidden="true"><path d={strokePath(sag)} /></svg>
        <Outline part={w.left} side="left" top={top} height={height} />
      </span>
    );
  }
  const cut = isArabic(word) ? splitAt(word) : null;
  return (
    <span ref={ref} className={`word word--live ${className}`} role="img" lang={isArabic(word) ? 'ar' : undefined} dir={isArabic(word) ? 'rtl' : undefined} aria-label={word} style={style}>
      <span className="letters" aria-hidden="true">{cut ? `${cut[0]}\u200d` : word}</span>
      <span className={`k${cut ? '' : ' k--apart'}`} aria-hidden="true"><Stroke sag={sag} /></span>
      {cut && <span className="letters letters--left" aria-hidden="true">{`\u200d${cut[1]}`}</span>}
    </span>
  );
}
