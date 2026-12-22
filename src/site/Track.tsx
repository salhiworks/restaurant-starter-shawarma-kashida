// After the order: the confirmation and the tracking page. The word begins at the right with its first
// letters and its stroke grows to the left with every step; when the order is done, the last letter
// stands at the other edge of the window. The wrap that was ordered gets longer with it.
// The engine decides every status and every time.
import { useEffect, useState, type CSSProperties } from 'react';
import { readTrackingToken, trackingPath, type OrderStatus, type TrackedOrder } from '@profitstudio/restaurant-engine';
import { useReadable, useTracking } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { drawable, layersOf, useDishes } from '../lib/dishes';
import { client, demo, isSimulated } from '../lib/engine';
import { money, phone, timeIn } from '../lib/format';
import { itemImage } from '../lib/images';
import { Link } from '../lib/router';
import { menu, myOrders } from '../lib/store';
import { Line } from './Checkout';
import { Photo, Wrap } from './Food';
import { Word } from './Word';

const STATUS: Record<OrderStatus, string> = {
  received: 'Waiting for the restaurant to accept', accepted: 'Accepted', preparing: 'On the grill', ready: 'Ready at the counter',
  out_for_delivery: 'On its way to you', completed: 'Handed over', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted in time', no_show: 'Not picked up',
};
/** How much of the window the word has crossed at each step. */
const REACH: Partial<Record<OrderStatus, number>> = { received: 0, accepted: 0.22, preparing: 0.52, ready: 0.82, out_for_delivery: 0.82, completed: 1 };
const REASON: Record<string, string> = {
  sold_out: 'Something you ordered sold out.', closing: 'The kitchen is closing.', too_busy: 'The kitchen is too busy right now.',
  outside_area: 'The address is outside the delivery area.', customer_request: 'Cancelled at your request.', test: 'This was a test order.', other: '',
};
const FINAL_BAD: OrderStatus[] = ['rejected', 'cancelled', 'expired', 'no_show'];
const STEPS: Record<'pickup' | 'delivery', OrderStatus[]> = {
  pickup: ['received', 'accepted', 'preparing', 'ready', 'completed'],
  delivery: ['received', 'accepted', 'preparing', 'out_for_delivery', 'completed'],
};
const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** Times read as the restaurant's clock, as they did at checkout; the device's until the restaurant is known. */
function useRestaurantTz() {
  const { ordering, menu: m } = useReadable(menu);
  return ordering?.timeZone ?? m?.timeZone ?? deviceTz;
}
function useToken() {
  const [token, setToken] = useState(() => readTrackingToken(location.hash));
  useEffect(() => { const on = () => setToken(readTrackingToken(location.hash)); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on); }, []);
  return token;
}
/** Follows the order; in a demo, refreshes as soon as the dashboard (this tab or another) changes it. */
function useOrder(token: string | null) {
  const t = useTracking(client, token, { pollMs: isSimulated ? 4000 : 15000 });
  useEffect(() => demo?.subscribe(() => void t.tracker?.refresh()), [t.tracker]);
  return t;
}

/** The word and the wrap at the length they have reached. Decoration for the eye: the words under it say the same. */
function Reach({ o }: { o: TrackedOrder }) {
  const c = useContent(); const { find } = useDishes();
  const bad = FINAL_BAD.includes(o.status); const reach = bad ? 0 : REACH[o.status] ?? 0;
  const line = o.lines.find((l) => drawable(l.name, l.options.map((x) => x.name))); const first = o.lines.map((l) => find(l.name)).find((i) => i && itemImage(i));
  const word = String(c.list('hero.wraps')[0]?.word ?? '').trim() || c.text('brand.arabic');
  return (
    <div className="reach" data-status={o.status} style={{ '--reach': reach } as CSSProperties} aria-hidden="true">
      {word && <Word word={word} className="reach-word" from={0.3} beat={o.status} ms={1100} />}
      {line ? <div className="reach-food"><Wrap layers={layersOf(line.name, line.options.map((x) => x.name))} sizes="(max-width: 699px) 190vw, 100vw" eager /></div>
        : first && <div className="reach-food reach-food--dish"><Photo path={itemImage(first)!} sizes="(max-width: 699px) 60vw, 30vw" eager /></div>}
    </div>
  );
}

export function OrderPlaced() {
  const token = useToken(); const t = useOrder(token); const tz = useRestaurantTz();
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <div className="track">
      {o && <Reach o={o} />}
      <div className="track-in">
        <div>
          <h1 className="h-big">We have your order</h1>
          {t.status === 'loading' && <p role="status" className="lead">Loading your order…</p>}
          {t.status === 'not_found' && <NotFound />}
          {o && (
            <>
              <p className="order-code h-mid">Order {o.code}</p>
              <p className="status-line lead">{o.status === 'received' ? `${o.business.name} will confirm it shortly${o.acceptanceDeadline ? `, by ${timeIn(o.acceptanceDeadline, tz)}` : ''}.` : `${STATUS[o.status]}.`}</p>
              <p className="track-actions">
                <Link to={trackingPath(token, '/track')} className="btn btn--big"><span>Track this order</span></Link>
                {__RESTAURANT_MODE__ === 'demo' && <Link to="/admin#/orders" className="text-btn">View demo dashboard</Link>}
              </p>
              {isSimulated && <p className="fine" role="note">Demo order: no restaurant receives this. It lives in this browser only.</p>}
              <p className="fine">Keep this page’s link to follow your order. Anyone with the link can see it, so share it only with people picking up for you.</p>
            </>
          )}
        </div>
        {o && <Details o={o} />}
      </div>
    </div>
  );
}

export function Track() {
  const token = useToken(); const t = useOrder(token);
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <div className="track">
      {o && <Reach o={o} />}
      <div className="track-in">
        <div>
          <h1 className="h-big">{o ? `Order ${o.code}` : 'Your order'}</h1>
          {t.status === 'loading' && <p role="status" className="lead">Loading your order…</p>}
          {t.status === 'not_found' && <NotFound />}
          {t.error && o && <p className="fine" role="status">Could not refresh just now; showing the last update.</p>}
          {o && <Progress o={o} />}
          {o && isSimulated && <p className="fine" role="note">Demo order: no restaurant receives this.</p>}
          {__RESTAURANT_MODE__ === 'demo' && o && o.status !== 'completed' && <p><Link to="/admin#/orders" className="text-btn">Open the demo dashboard to move this order along</Link></p>}
        </div>
        {o && <Details o={o} />}
      </div>
    </div>
  );
}

function Progress({ o }: { o: TrackedOrder }) {
  const final = FINAL_BAD.includes(o.status); const tz = useRestaurantTz();
  const at = new Map(o.timeline.map((e) => [e.status, e.at]));
  const timed = !final && o.status !== 'completed' && !(o.status === 'ready' && o.method === 'pickup');
  return (
    <>
      <p className={`status-line lead${final ? ' bad' : ''}`} role="status" aria-live="polite">
        <strong>{STATUS[o.status]}</strong>{final && o.reason && REASON[o.reason] ? `. ${REASON[o.reason]}` : ''}
        {timed && <>, {o.asap ? 'ready around' : 'scheduled for'} {timeIn(o.estimatedReadyAt, tz, !o.asap)}</>}
      </p>
      {!final && (
        <ol className="steps">
          {STEPS[o.method].map((s) => (
            <li key={s} className={s === o.status ? 'current' : at.has(s) ? 'done' : undefined} aria-current={s === o.status ? 'step' : undefined}>
              <span>{s === 'received' ? 'Received' : STATUS[s]}</span><i aria-hidden="true" />{at.get(s) ? <span>{timeIn(at.get(s)!, tz)}</span> : <span className="sr-only">not yet</span>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function Details({ o }: { o: TrackedOrder }) {
  return (
    <section aria-labelledby="od" className="summary">
      <h2 id="od" className="h-mid">What you ordered</h2>
      <p>{o.method === 'pickup' ? 'Pickup' : `Delivery${o.deliveryArea ? ` to ${o.deliveryArea}` : ''}`}, pay {o.payment.method === 'cash' ? 'cash' : 'by card'} in person</p>
      <ul className="lines">{o.lines.map((l, i) => <Line key={i} q={l.quantity} name={l.name} size={l.variantName} options={l.options.map((x) => x.name)} total={money(l.lineTotal, o.currency)} />)}</ul>
      <p className="details-total"><span>Total</span><span>{money(o.total, o.currency)}</span></p>
      {o.business.phone && <p>Questions? Call <a href={`tel:${o.business.phone}`}>{phone(o.business.phone)}</a>.</p>}
    </section>
  );
}

function NoToken() {
  const mine = myOrders();
  return (
    <div className="plain">
      <h1 className="h-big">Track an order</h1>
      <p className="lead">Open the link from your order confirmation to follow it.</p>
      {mine.length > 0
        ? <><h2 className="h-mid">Orders from this browser</h2><ul>{mine.map((o) => <li key={o.code}><Link to={trackingPath(o.token, '/track')} className="btn"><span>Order {o.code}</span></Link></li>)}</ul></>
        : <p><Link to="/menu" className="btn btn--big"><span>See the menu</span></Link></p>}
    </div>
  );
}
function NotFound() { return <p role="alert" className="problem">We could not find this order. Check that you opened the whole link from your confirmation.</p>; }
