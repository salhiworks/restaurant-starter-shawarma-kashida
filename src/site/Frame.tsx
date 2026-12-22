// The frame of every public page. The navigation is one line across the window with the pages set into
// it, the way the letters of a word stand on their stroke. On a phone the line is at the bottom, where
// the thumb is, with the order at its end.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MODE_NOTICES, type MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { usualLine, useUsual } from '../lib/dishes';
import { demo, isSimulated } from '../lib/engine';
import { phone, price } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { Link, navigate } from '../lib/router';
import { cart, forgetMyOrders, menu } from '../lib/store';
import { DishWindow } from './DishWindow';
import { OrderDialog } from './Order';
import { statusWords } from './StatusLine';
import { calm, UiContext, type Ui } from './ui';
import { Word } from './Word';

/**
 * Demo and preview only: what this website is, in the engine's words, at the foot of every page.
 * Nothing sits over the website itself (docs/DEMO-PRESENTATION.md): the checkout says it again above
 * "Place order". Callers branch on the build-time constant, so production never contains it.
 */
function DemoNotice() {
  const n = MODE_NOTICES[__RESTAURANT_MODE__ === 'demo' ? 'demo' : 'preview'];
  return <p><strong>{n.title}.</strong> {n.body}</p>;
}

const PAGES = [{ to: '/menu', label: 'Menu' }, { to: '/the-letter', label: 'The letter' }, { to: '/visit', label: 'Visit' }, { to: '/track', label: 'Track' }];
/** Pages where the order is already the whole page: the line keeps the pages and drops the order button. */
const ORDER_PAGES = ['/cart', '/checkout'];
const SITE_IMAGES = ['letter.image', 'visit.image'];

export function Frame({ path, children }: { path: string; children: ReactNode }) {
  const { itemCount, lines } = useReadable(cart);
  const { menu: m, ordering } = useReadable(menu);
  const c = useContent(); const usual = useUsual();
  // The layers a wrap is drawn from always ship with the starter, so they count as long as a wrap is drawn.
  const usesBundled = useMemo(() => !isSimulated && (
    SITE_IMAGES.some((id) => isBundledPicture(c.image(id)?.path))
    || (m?.categories ?? []).some((cat) => cat.items.some((i) => isBundledPicture(itemImage(i))))
  ), [c, m]);
  const name = c.text('brand.name'); const arabic = c.text('brand.arabic').trim(); const place = c.text('brand.place');
  // A display estimate from the engine's own line estimates; checkout shows the engine's quote.
  const estimate = useMemo(() => lines.reduce((n, l) => n + l.display.unitEstimate * l.quantity, 0), [lines]);

  const [orderOpen, setOrderOpen] = useState(false);
  const [dish, setDish] = useState<MenuItem | null>(null);
  const [said, setSaid] = useState('');
  const [toast, setToast] = useState('');
  const button = useRef<HTMLButtonElement>(null);

  const openOrder = useCallback(() => {
    if (location.pathname === '/checkout') { navigate('/cart'); return; } // checkout re-quotes when it opens again
    setOrderOpen(true);
  }, []);
  /** The order button stretches for a moment; screen readers hear what went in. */
  const added = useCallback((what: string) => {
    setSaid(''); requestAnimationFrame(() => setSaid(`${what} added to your order.`));
    if (!calm()) button.current?.animate([{ transform: 'none' }, { transform: 'scaleX(1.16)', offset: 0.3 }, { transform: 'scaleX(.97)', offset: 0.7 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  }, []);
  const openDish = useCallback((item: MenuItem) => setDish(item), []);
  const addDish = useCallback((item: MenuItem) => {
    const line = usualLine(item, usual(item.name));
    if (!line) { setDish(item); return; }
    cart.add(line); added(item.name);
  }, [usual, added]);
  const ui = useMemo<Ui>(() => ({ openOrder, openDish, addDish, added }), [openOrder, openDish, addDish, added]);

  // Demo and preview: the demo back to its fixture, in this browser only. Production folds it away.
  const resetDemo = __RESTAURANT_MODE__ !== 'production' ? () => {
    if (!demo || !confirm('Reset the demo? Orders and changes made in this browser are removed.')) return;
    demo.reset(); cart.clear(); forgetMyOrders(); void menu.load();
    navigate('/');
    document.getElementById('main')?.focus({ preventScroll: true });
    setToast('The demo is reset.');
    window.setTimeout(() => setToast(''), 4500);
  } : undefined;

  useEffect(() => { setOrderOpen(false); setDish(null); }, [path]);

  const a = ordering?.business.address;
  const links = c.list('footer.links').map((x) => x.link as { href: string; label?: string } | null).filter((l): l is { href: string; label?: string } => !!l);
  const items = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  const status = ordering && statusWords(ordering);
  const page = (n: { to: string; label: string }) => <Link key={n.to} to={n.to} className="on-line" aria-current={path === n.to ? 'page' : undefined}><span>{n.label}</span></Link>;

  return (
    <UiContext.Provider value={ui}>
      <div className="site">
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link to="/" className="brand on-line" aria-label={`${name}, home`}><span>{name}</span></Link>
          {status && <p className={`top-status ${status.tone}`}>{status.head}</p>}
          <div className="bar">
            <nav aria-label="Pages">{PAGES.map(page)}</nav>
            {!ORDER_PAGES.includes(path) && (
              <span className="on-line on-line--order">
                <button type="button" ref={button} className="order-btn" onClick={openOrder} aria-haspopup="dialog" data-full={itemCount > 0 || undefined}
                  aria-label={itemCount ? `Your order, ${items}${m ? `, ${price(estimate, m.currency)}` : ''}` : 'Your order, empty'}>
                  <span>Order</span>{itemCount > 0 && m && <span className="order-sum" data-sum={price(estimate, m.currency)} />}
                </button>
              </span>
            )}
          </div>
        </header>

        <main id="main" tabIndex={-1}>{children}</main>

        <footer className="foot">
          <div className="foot-in">
            <div className="foot-where">
              {place && <p className="foot-place">{place}</p>}
              {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
              {ordering?.business.phone && <a href={`tel:${ordering.business.phone}`}>{phone(ordering.business.phone)}</a>}
              {links.map((l, i) => <a key={i} href={l.href} rel="noopener">{l.label || l.href.replace(/^(mailto|tel):/, '')}</a>)}
            </div>
            <div className="foot-small">
              {c.text('footer.note') && <p>{c.text('footer.note')}</p>}
              {__RESTAURANT_MODE__ !== 'production' && <DemoNotice />}
              {/* The bundled pictures are AI illustrations. The demo and preview always say so; a live
                  site says so quietly only while it still shows one of them. */}
              {isSimulated
                ? <p>The food and the shop are AI illustrations made for this demo.</p>
                : usesBundled && <p>Illustrative food pictures made with AI.</p>}
              <p className="foot-links">
                <Link to="/admin">{__RESTAURANT_MODE__ === 'demo' ? 'Demo dashboard' : 'Restaurant dashboard'}</Link>
                {__RESTAURANT_MODE__ !== 'production' && <button type="button" onClick={resetDemo}>{MODE_NOTICES.demo.reset}</button>}
              </p>
            </div>
          </div>
          {arabic ? <Word word={arabic} className="foot-word" /> : <p className="foot-name" aria-hidden="true">{name}</p>}
        </footer>

        <OrderDialog open={orderOpen} onClose={() => setOrderOpen(false)} />
        {dish && m && <DishWindow key={dish.id} item={dish} currency={m.currency} onClose={(did) => { setDish(null); if (did) added(dish.name); }} />}
        <p className="sr-only" role="status" aria-live="polite">{said}</p>
        <div className="toast-region" role="status" aria-live="polite">{toast && <p className="toast">{toast}</p>}</div>
      </div>
    </UiContext.Provider>
  );
}
