// The first screen: one Arabic word as wide as the window, and one wrap from edge to edge along it.
// The four wraps are one choice; choosing changes the wrap, the word when it has another one, and what
// the order button puts in.
import { Fragment, useState } from 'react';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { isThere, layersOf, lowest, useDishes, useUsual } from '../lib/dishes';
import { price } from '../lib/format';
import { itemImage } from '../lib/images';
import { menu } from '../lib/store';
import { Photo, Wrap } from './Food';
import { StatusLine } from './StatusLine';
import { useUi } from './ui';
import { Word } from './Word';

export const HERO_SIZES = '(max-width: 699px) 250vw, 106vw';
const FIRST = 'photos/wrap-beef.png'; // what index.html preloads: shown until the menu has loaded

export function Hero() {
  const c = useContent(); const { menu: m, ordering } = useReadable(menu); const { find } = useDishes(); const usual = useUsual(); const ui = useUi();
  const [pick, setPick] = useState<string | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  const rows = c.list('hero.wraps').map((r) => ({ word: String(r.word ?? '').trim(), item: find(String(r.dish ?? '')) }));
  const wraps = rows.filter((r): r is { word: string; item: MenuItem } => !!r.item);
  const chosen = wraps.find((r) => r.item.id === pick) ?? wraps.find((r) => isThere(r.item)) ?? wraps[0] ?? null;
  const word = chosen?.word || (m ? '' : String(c.list('hero.wraps')[0]?.word ?? '')) || c.text('brand.arabic') || c.text('brand.name');
  const path = chosen ? itemImage(chosen.item) : m ? null : FIRST;
  const show = path && !gone.includes(path) ? path : null;
  const open = chosen && isThere(chosen.item);
  return (
    <section className="hero" data-waiting={!m || undefined} aria-labelledby="hero-h">
      <Word word={word} className="hero-word" from={0.12} ms={1300} />
      <div className="hero-wrap" key={chosen?.item.id ?? 'first'}>
        {show ? <Photo path={show} alt={chosen ? `${chosen.item.name} wrap, end to end` : ''} sizes={HERO_SIZES} eager first onGone={() => setGone((g) => [...g, show])} />
          : chosen && <Wrap layers={layersOf(chosen.item.name, usual(chosen.item.name))} sizes={HERO_SIZES} eager />}
      </div>
      <div className="hero-foot">
        {/* Until the menu is here the owner's own list keeps the place of every line, so nothing jumps. */}
        {!m && rows.length > 1 && <div className="hero-picks" aria-hidden="true">{c.list('hero.wraps').map((r, i) => <Fragment key={i}>{i > 0 && <i />}<span className="hero-pick"><span className="hero-name">{String(r.dish ?? '')}</span><span className="hero-price" /></span></Fragment>)}</div>}
        {wraps.length > 1 && (
          <fieldset className="hero-picks">
            <legend className="sr-only">Which wrap?</legend>
            {wraps.map(({ item }, i) => (<Fragment key={item.id}>
              {i > 0 && <i aria-hidden="true" />}
              <label className="hero-pick" data-gone={!isThere(item) || undefined}>
                <input type="radio" name="hero" checked={item.id === chosen?.item.id} disabled={!isThere(item)} onChange={() => setPick(item.id)} />
                <span className="hero-name">{item.name}</span>
                <span className="hero-price">{isThere(item) ? m && price(lowest(item), m.currency) : 'sold out'}</span>
              </label>
            </Fragment>))}
          </fieldset>
        )}
        <div className="hero-say">
          <h1 id="hero-h">{c.text('hero.line')}</h1>
          {chosen ? <p className="hero-what">{chosen.item.description}</p> : !m && <p className="hero-what" data-blank>&nbsp;</p>}
          {ordering ? <StatusLine status={ordering} /> : <p className="status blank" data-blank>&nbsp;</p>}
        </div>
        {!m && <div className="hero-do" data-blank aria-hidden="true"><span className="btn btn--big">Add it as it comes</span><span className="text-btn">Change what goes in</span></div>}
        {chosen && m && (
          <div className="hero-do">
            {open ? <button type="button" className="btn btn--big" onClick={() => ui.addDish(chosen.item)}><span>Add it as it comes</span><span>{price(lowest(chosen.item), m.currency)}</span></button> : <p className="lead">Sold out tonight.</p>}
            {open && <button type="button" className="text-btn" onClick={() => ui.openDish(chosen.item)}>Change what goes in</button>}
          </div>
        )}
      </div>
    </section>
  );
}
