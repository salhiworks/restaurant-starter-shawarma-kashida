// Food standing on a line. A wrap lies along its own Arabic name, between the letters; every other dish
// stands on one line that runs through the whole row.
import type { CSSProperties, ReactNode } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { isThere, layersOf, lowest, useUsual } from '../lib/dishes';
import { price } from '../lib/format';
import { isWidePicture, itemImage } from '../lib/images';
import { Photo, Wrap } from './Food';
import { useUi } from './ui';
import { measure, Word } from './Word';

const vars = (word: string | null) => { const k = measure(word); return { '--r': k.r, '--l': k.l, '--t': k.t, '--b': k.b } as CSSProperties; };

/** Name, price and the two ways to order: the name opens the dish (the whole entry is its target), "Add" takes it as it comes. */
function Words({ item, currency, big }: { item: MenuItem; currency: string; big?: boolean }) {
  const ui = useUi(); const there = isThere(item); const H = 'h3';
  const from = item.variants.length > 1 && new Set(item.variants.map((v) => v.price)).size > 1;
  return (
    <div className="dish-words">
      <H className={`dish-name${big ? ' dish-name--big' : ''}`}>{there ? <button type="button" onClick={() => ui.openDish(item)} aria-haspopup="dialog">{item.name}</button> : item.name}</H>
      {item.description && <p className="dish-text">{item.description}</p>}
      <p className="dish-buy">
        {there
          ? <><span className="dish-price">{from && <small>from </small>}{price(lowest(item), currency)}</span><button type="button" className="btn btn--add" onClick={() => ui.addDish(item)} aria-label={`Add ${item.name}`}><span>Add</span></button></>
          : <span className="dish-gone">Sold out tonight</span>}
      </p>
    </div>
  );
}

/** One wrap on the stroke of its own name. */
export function LongLine({ item, word, currency, eager }: { item: MenuItem; word: string | null; currency: string; eager?: boolean }) {
  const usual = useUsual(); const path = itemImage(item); const sizes = '(max-width: 699px) 190vw, 90vw';
  return (
    <article className="long" data-gone={!isThere(item) || undefined} style={vars(word)}>
      {word ? <Word word={word} className="long-word" /> : <span className="long-word long-word--none" />}
      <div className="long-wrap">
        {path ? <Photo path={path} sizes={sizes} eager={eager} /> : <Wrap layers={layersOf(item.name, usual(item.name))} sizes={sizes} eager={eager} />}
      </div>
      <Words item={item} currency={currency} big />
    </article>
  );
}

/** A row of dishes on one line; `word` puts the row on the stroke of an Arabic word instead. */
export function Shelf({ items, currency, word = null, eager }: { items: MenuItem[]; currency: string; word?: string | null; eager?: boolean }) {
  return (
    <div className="shelf" data-n={items.length} data-word={word ? true : undefined} style={vars(word)}>
      {word && <Word word={word} className="shelf-word" />}
      <ul role="list">
        {items.map((i) => {
          const path = itemImage(i);
          return (
            <li key={i.id} className="dish" data-gone={!isThere(i) || undefined} data-wide={isWidePicture(path) || undefined} data-plain={!path || undefined}>
              <div className="dish-fig">{path && <Photo path={path} sizes={isWidePicture(path) ? '(max-width: 699px) 92vw, 46vw' : '(max-width: 699px) 46vw, 24vw'} eager={eager} />}</div>
              <Words item={i} currency={currency} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Rows of two and three, so that a category never ends on one dish alone. */
export function inRows(items: MenuItem[]): MenuItem[][] {
  const n = items.length; if (n <= 3) return n ? [items] : [];
  const sizes: number[] = []; let left = n;
  if (n % 3 === 1) { sizes.push(2, 2); left -= 4; } else if (n % 3 === 2) { sizes.push(2); left -= 2; }
  while (left > 0) { sizes.push(3); left -= 3; }
  let at = 0; return sizes.map((s) => items.slice(at, (at += s)));
}

/** A heading that stands on the stroke of its Arabic word. */
export function OnWord({ word, children }: { word: string | null; children: ReactNode }) {
  return <div className="onword" style={vars(word)}><div className="onword-in">{children}</div>{word ? <Word word={word} className="onword-word" /> : <span className="rule" />}</div>;
}
