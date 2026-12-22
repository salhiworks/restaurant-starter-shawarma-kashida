// The home page after the first screen: a wrap to make your own, three small dishes on one letter, the
// tray, the letter itself, and the shop at night.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { isThere, useArabic, useDishes } from '../lib/dishes';
import { price } from '../lib/format';
import { itemImage } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { Photo } from './Food';
import { Hero } from './Hero';
import { Make } from './Make';
import { Shelf } from './Shelf';
import { useUi } from './ui';
import { Word } from './Word';

export function Home() {
  const c = useContent(); const ui = useUi(); const { menu: m, ordering } = useReadable(menu); const { find } = useDishes(); const arabic = useArabic();
  const build = c.text('home.build') ? find(c.text('home.build')) : null;
  const small = c.list('home.small').map((r) => find(String(r.dish ?? ''))).filter((i): i is MenuItem => !!i);
  const smallCategory = m?.categories.find((k) => k.items.some((i) => i.id === small[0]?.id)) ?? null;
  const tray = c.text('home.tray') ? find(c.text('home.tray')) : null; const trayPath = tray && itemImage(tray);
  const spits = c.image('letter.image'); const place = c.image('visit.image'); const word = c.text('brand.arabic').trim();
  const a = ordering?.business.address;
  return (
    <>
      <Hero />
      {build && m && isThere(build) && (
        <section className="cream build" aria-labelledby="build-h">
          <Make key={build.id} item={build} currency={m.currency} inline start={c.text('home.buildStart').split(',').map((s) => s.trim()).filter(Boolean)} onDone={() => ui.added(build.name)}
            head={<h2 id="build-h" className="h-big">{c.text('home.buildTitle')}</h2>} />
        </section>
      )}
      {small.length > 0 && m && (
        <section className="small" aria-labelledby="small-h">
          <h2 id="small-h" className="sr-only">{smallCategory?.name ?? 'Small dishes'}</h2>
          <Shelf items={small} currency={m.currency} word={smallCategory && arabic(smallCategory.name)} />
          <p className="to-menu"><Link to="/menu" className="btn btn--big"><span>The whole menu</span></Link></p>
        </section>
      )}
      {tray && m && (
        <section className="tray" aria-labelledby="tray-h">
          {trayPath && <div className="tray-photo"><Photo path={trayPath} alt={tray.name} sizes="(max-width: 699px) 210vw, 104vw" /></div>}
          <div className="tray-words">
            <h2 id="tray-h" className="h-big">{tray.name}</h2>
            <p className="lead">{tray.description}</p>
            {isThere(tray)
              ? <button type="button" className="btn btn--big" onClick={() => ui.openDish(tray)}><span>Order the tray</span><span>{tray.variants.length ? tray.variants.filter((v) => v.available).map((v) => `${price(v.price, m.currency)}`)[0] : price(tray.price ?? 0, m.currency)}</span></button>
              : <p>Sold out tonight.</p>}
          </div>
        </section>
      )}
      <section className="pink about" aria-labelledby="about-h">
        {word && <Word word={word} className="about-word" />}
        <div className="about-words">
          <h2 id="about-h" className="h-big">{c.text('letter.title')}</h2>
          <div><p className="lead">{c.text('letter.intro')}</p><p><Link to="/the-letter" className="text-btn">Pull the letter yourself</Link></p></div>
        </div>
        {spits && <div className="bleed"><Photo path={spits.path} w={spits.w} alt={spits.alt} sizes="100vw" /></div>}
      </section>
      <section className="where" aria-labelledby="where-h">
        <div className="where-words">
          <h2 id="where-h" className="h-big">{c.text('visit.title')}</h2>
          {a && <p className="lead">{a.line1}, {a.locality}. {c.text('visit.parking')}</p>}
          <p><Link to="/visit" className="btn btn--big"><span>Hours and directions</span></Link></p>
        </div>
        {place && <div className="bleed bleed--place"><Photo path={place.path} w={place.w} alt={place.alt} sizes="100vw" /></div>}
      </section>
    </>
  );
}
