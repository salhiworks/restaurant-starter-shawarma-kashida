// What the design asks of the menu: a dish by its name, its Arabic word, what usually goes in it,
// and the layers a wrap is drawn from. Everything is matched by name and everything has a way out:
// no word, no usual, no layer or no picture leaves an ordinary dish that can still be ordered.
import { useMemo } from 'react';
import type { MenuItem, Menu } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { createItemSelection, type CartLine, type ItemSelection } from '@profitstudio/restaurant-engine/storefront';
import { BEHIND, BREADS, DOUBLE, FILLINGS, TOPPINGS } from '../content/layers';
import { useContent } from './content';
import { menu } from './store';

const fold = (s: string) => s.trim().toLowerCase().normalize('NFKC').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ');
export const same = (a: string, b: string) => fold(a) === fold(b);
const get = <T,>(table: Record<string, T>, name: string): T | undefined => { const k = Object.keys(table).find((x) => same(x, name)); return k === undefined ? undefined : table[k]; };

export const allItems = (m: Menu | null | undefined): MenuItem[] => (m?.categories ?? []).flatMap((c) => c.items);
export function useDishes() {
  const { menu: m } = useReadable(menu);
  return useMemo(() => { const all = allItems(m); return { all, find: (name: string) => all.find((i) => same(i.name, name)) ?? null }; }, [m]);
}

/** The Arabic word of a category or a dish, from the content (or null). */
export function useArabic() {
  const c = useContent(); const list = c.list('words.list');
  return (name: string) => { const w = list.find((r) => same(String(r.name ?? ''), name)); return w ? String(w.word ?? '').trim() || null : null; };
}

/** The options that are in a dish when it opens, by name. */
export function useUsual() {
  const c = useContent(); const list = c.list('usual.list');
  return (name: string) => { const r = list.find((x) => same(String(x.dish ?? ''), name)); return r ? String(r.options ?? '').split(',').map((s) => s.trim()).filter(Boolean) : []; };
}

/** A wrap is a dish with a bread to choose that the pictures know. */
export const isWrap = (item: MenuItem) => item.modifierGroups.some((g) => g.options.some((o) => get(BREADS, o.name) !== undefined)) && item.variants.length <= 3;

export interface Layer { file: string; half?: 'left' | 'right'; place?: 'behind' | 'filling' }
/** The wrap as it is made right now: bread, filling, then what was laid on it. */
export function layersOf(name: string, options: string[]): Layer[] {
  const out: Layer[] = [];
  const bread = options.map((o) => get(BREADS, o)).find(Boolean) ?? 'bread';
  out.push({ file: bread });
  const filling = options.map((o) => get(FILLINGS, o)).find(Boolean) ?? get(FILLINGS, name);
  const twice = options.some((o) => same(o, DOUBLE));
  const put = (f: string, half?: Layer['half']) => { if (twice) out.push({ file: `${f}-double`, half, place: 'filling' }); out.push({ file: f, half, place: 'filling' }); };
  for (const [option, file] of BEHIND) if (options.some((o) => same(o, option))) out.push({ file, place: 'behind' });
  if (filling === 'half') { put('beef', 'left'); put('chicken', 'right'); } else if (filling) put(filling);
  for (const [option, file] of TOPPINGS) if (options.some((o) => same(o, option))) out.push({ file });
  return out;
}
/** True when any of these options is a bread the pictures know: a line of an order can be drawn. */
export const drawable = (name: string, options: string[]) => options.some((o) => get(BREADS, o) !== undefined) && (get(FILLINGS, name) !== undefined || options.some((o) => get(FILLINGS, o) !== undefined));

export const lowest = (item: MenuItem) => (item.variants.length ? Math.min(...item.variants.filter((v) => v.available || item.variants.every((x) => !x.available)).map((v) => v.price)) : item.price ?? 0);
/** Nothing to decide: the dish can go straight into the order. */
export const simple = (item: MenuItem) => item.variants.length === 0 && item.modifierGroups.length === 0;

/** The ids of the options that usually go in, for the groups of this dish, within each group's maximum. */
export function usualIds(item: MenuItem, names: string[]): { group: string; option: string }[] {
  return item.modifierGroups.flatMap((g) => {
    const mine = g.options.filter((o) => o.available && names.some((n) => same(n, o.name)));
    return (g.max === null ? mine : mine.slice(0, g.max)).map((o) => ({ group: g.id, option: o.id }));
  });
}
/** Lays the usual into a selection: the first size that is there, and the options by name. */
export function layUsual(sel: ItemSelection, item: MenuItem, names: string[]) {
  const v = item.variants.find((x) => x.available); if (v) sel.chooseVariant(v.id);
  for (const { group, option } of usualIds(item, names)) {
    if (!sel.getSnapshot().groups.find((g) => g.group.id === group)?.selected.includes(option)) sel.toggleOption(group, option);
  }
}
/** The dish as it usually comes, as a line of the order; null when something still has to be decided. */
export function usualLine(item: MenuItem, names: string[]): CartLine | null {
  const sel = createItemSelection(item);
  layUsual(sel, item, names);
  return sel.getSnapshot().canAdd ? sel.confirm() : null;
}
export const isThere = (item: MenuItem) => item.available && (item.variants.length === 0 || item.variants.some((v) => v.available));
