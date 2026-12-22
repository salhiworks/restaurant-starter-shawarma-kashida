// Where and when. The address, phone, today's status, weekly hours and delivery areas are the
// engine's (restaurant settings); only the words around them are content.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { Photo } from './Food';
import { StatusLine } from './StatusLine';
import { WeekHours } from './WeekHours';

export function Visit() {
  const c = useContent(); const { ordering: s } = useReadable(menu);
  const a = s?.business.address; const place = c.image('visit.image');
  const zones = s?.methods.delivery.enabled ? s.methods.delivery.zones ?? [] : [];
  return (
    <div className="visit">
      {place && <div className="bleed bleed--place"><Photo path={place.path} w={place.w} alt={place.alt} sizes="100vw" eager first /></div>}
      <section className="visit-top" aria-labelledby="visit-h">
        <h1 id="visit-h" className="h-big">{c.text('visit.title')}</h1>
        <div className="visit-where">
          {a && <address className="h-mid">{a.line1}{a.line2 && <>, {a.line2}</>}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
          {c.text('visit.parking') && <p>{c.text('visit.parking')}</p>}
          {s?.business.phone && <p><a href={`tel:${s.business.phone}`} className="text-btn">{phone(s.business.phone)}</a></p>}
          {s && <StatusLine status={s} />}
        </div>
        <div className="visit-body">{c.text('visit.body').split(/\n{2,}/).map((p, i) => <p key={i} className={i ? undefined : 'lead'}>{p}</p>)}{c.on('visit.halal') && c.text('visit.halalText') && <p>{c.text('visit.halalText')}</p>}</div>
      </section>
      <section className="cream visit-hours"><WeekHours /></section>
      <section className="visit-out" aria-labelledby="delivery">
        <h2 id="delivery" className="h-big">Delivery</h2>
        {s && (zones.length === 0
          ? <p className="lead">We are not delivering right now. Pickup is on whenever we are open.</p>
          : (
            <>
              <p className="lead">About {s.methods.delivery.prepMinutes} minutes to your door.{s.methods.pickup.enabled && ` Picking up is quicker: about ${s.methods.pickup.prepMinutes}.`}</p>
              <ul className="zones">{zones.map((z) => <li key={z.id}><span>{z.name}{z.minimum ? <small> orders from {price(z.minimum, s.currency)}</small> : null}</span><i aria-hidden="true" /><span>{z.fee ? price(z.fee, s.currency) : 'Free'}</span></li>)}</ul>
            </>
          ))}
        <p><Link to="/menu" className="btn btn--big"><span>Order now</span></Link></p>
      </section>
    </div>
  );
}
