// The menu. Wraps come first, one long line each; everything else stands on lines, two and three to a
// row. The names of the categories are set into one line of their own that stays at the top.
import { useEffect, useState, type MouseEvent } from 'react';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { isWrap, useArabic } from '../lib/dishes';
import { menu } from '../lib/store';
import { inRows, LongLine, OnWord, Shelf } from './Shelf';
import { StatusLine } from './StatusLine';
import { calm, slug } from './ui';

export function MenuPage() {
  const c = useContent(); const arabic = useArabic(); const { menu: m, ordering, error } = useReadable(menu);
  const cats = (m?.categories ?? []).filter((k) => k.items.length > 0);
  const [here, setHere] = useState('');
  useEffect(() => {
    const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setHere(e.target.id); }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.cat').forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [cats.length]);
  // Keeps the current name in sight on a narrow line, without moving the page.
  useEffect(() => { const nav = document.querySelector<HTMLElement>('.cats'); const a = nav?.querySelector<HTMLElement>('[aria-current]'); if (nav && a) nav.scrollTo({ left: a.offsetLeft - 60, behavior: calm() ? 'auto' : 'smooth' }); }, [here]);
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault(); const el = document.getElementById(id); if (!el) return;
    el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };
  return (
    <div className="menu">
      <div className="menu-top">
        <h1 className="h-big">Menu</h1>
        <div>
          {c.on('notice.show') && c.text('notice.text') && <p className="lead">{c.text('notice.text')}</p>}
          {ordering && <StatusLine status={ordering} />}
        </div>
      </div>
      {cats.length > 1 && <nav className="cats" aria-label="Menu sections">{cats.map((k) => <a key={k.id} href={`#${slug(k.name)}`} className="on-line" aria-current={here === slug(k.name) ? 'location' : undefined} onClick={go(slug(k.name))}><span>{k.name}</span></a>)}</nav>}
      {!m && (error ? <p className="lead menu-wait" role="alert">The menu could not be loaded. Check your connection and try again.</p> : <p className="lead menu-wait" role="status">Loading the menu…</p>)}
      {m && cats.map((k, n) => {
        const wraps = k.items.filter(isWrap); const rest = k.items.filter((i) => !isWrap(i));
        return (
          <section key={k.id} id={slug(k.name)} className="cat" aria-labelledby={`${slug(k.name)}-h`}>
            <OnWord word={arabic(k.name)}><h2 id={`${slug(k.name)}-h`} className="h-big" tabIndex={-1}>{k.name}</h2>{k.description && <p className="lead">{k.description}</p>}</OnWord>
            {wraps.map((i, j) => <LongLine key={i.id} item={i} word={arabic(i.name)} currency={m.currency} eager={n === 0 && j === 0} />)}
            {inRows(rest).map((row) => <Shelf key={row[0]!.id} items={row} currency={m.currency} />)}
          </section>
        );
      })}
      {m && c.on('visit.halal') && c.text('visit.halalText') && <p className="lead menu-wait">{c.text('visit.halalText')}</p>}
    </div>
  );
}
