// Making a dish. A wrap is read along one line from left to right (bread, filling, sauce, pickles,
// extras: the engine's own option groups) and is drawn as it is made, from photographed layers. Any
// other dish shows its picture beside the same choices. The engine's selection controller checks every
// rule; this only shows them.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { isWrap, layersOf, layUsual, useUsual } from '../lib/dishes';
import { money, price } from '../lib/format';
import { itemImage } from '../lib/images';
import { cart } from '../lib/store';
import { isCutout, Photo, Wrap } from './Food';
import { calm } from './ui';

export function Make({ item, currency, head, inline, start, onDone }: { item: MenuItem; currency: string; head: ReactNode; inline?: boolean; start?: string[]; onDone(): void }) {
  const form = useRef<HTMLFormElement>(null); const uid = useId();
  const usual = useUsual(); const sel = useItemSelection(item);
  const [attempt, setAttempt] = useState(0);
  const wrap = isWrap(item); const path = itemImage(item);
  // What usually goes in is already laid when the dish opens, with the first size that is there.
  const laid = useRef<unknown>(null);
  useEffect(() => { if (laid.current !== sel.selection) { laid.current = sel.selection; layUsual(sel.selection, item, start?.length ? start : usual(item.name)); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sel.selection]);
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => {
    if (!attempt) return;
    const el = form.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [attempt]);

  const names = sel.groups.flatMap((g) => g.group.options.filter((o) => g.selected.includes(o.id)).map((o) => o.name));
  const at = item.variants.findIndex((v) => v.id === sel.variantId);
  const length = item.variants.length > 1 && at >= 0 ? 0.8 + (0.2 * at) / (item.variants.length - 1) : 1;
  const sizeMissing = attempt > 0 && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  const submit = () => {
    const line = sel.selection.confirm();
    if (!line) { setAttempt((n) => n + 1); return; }
    cart.add(line);
    if (inline) { sel.selection.setQuantity(1); }
    onDone();
  };
  const sizes = item.variants.length > 0 && (
    <fieldset className="sizes" aria-invalid={sizeMissing || undefined} aria-describedby={sizeMissing ? `${uid}size` : undefined}>
      <legend>{wrap ? 'Length' : 'Size'}</legend>
      <div className="sizes-in">
        {item.variants.map((v) => (
          <label key={v.id} className="opt">
            <input type="radio" name={`${uid}v`} checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
            <span>{v.name}</span><span className="opt-more">{v.available ? price(v.price, currency) : 'sold out'}</span>
          </label>
        ))}
      </div>
      {sizeMissing && <p id={`${uid}size`} className="problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
    </fieldset>
  );
  const groups = sel.groups.map((g) => (
    <fieldset key={g.group.id} className="group" aria-describedby={g.problem ? `${uid}${g.group.id}` : undefined} aria-invalid={g.problem ? true : undefined}>
      <legend><span className="group-name">{g.group.name}</span> <span className="group-rule">{g.rule}</span></legend>
      {g.group.options.map((o) => (
        <label key={o.id} className="opt">
          <input type={g.control} name={`${uid}g${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
          <span>{o.name}</span>
          {!o.available ? <span className="opt-more">sold out</span> : o.priceDelta ? <span className="opt-more">+{price(o.priceDelta, currency)}</span> : null}
        </label>
      ))}
      {g.problem && <p id={`${uid}${g.group.id}`} className="problem" tabIndex={-1}>{g.problem}</p>}
    </fieldset>
  ));
  const picture = wrap
    ? <div className="make-stage" style={{ '--long': length } as React.CSSProperties}><Wrap layers={layersOf(item.name, names)} sizes="(max-width: 699px) 150vw, 94vw" eager={!inline} /></div>
    : path && <div className={`make-fig${isCutout(path) ? '' : ' make-fig--photo'}`}><Photo path={path} sizes="(max-width: 699px) 92vw, 620px" eager /></div>;
  return (
    <form ref={form} className={`make ${wrap ? 'make--wrap' : path ? 'make--dish' : 'make--plain'}${inline ? ' make--inline' : ''}`} onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
      <div className="make-scroll">
        {wrap && <div className="make-head">{head}</div>}
        {picture}
        <div className="make-body">
          {!wrap && <div className="make-head">{head}</div>}
          {!wrap && sizes}
          {groups.length > 0 && <div className="make-line" data-n={groups.length}>{groups}</div>}
          <div className="make-end">
            {item.allowInstructions && !inline && (
              <div className="field">
                <label htmlFor={`${uid}note`}>Note for the kitchen <span className="field-opt">(optional)</span></label>
                <textarea id={`${uid}note`} maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} />
              </div>
            )}
            <div className="facts">
              {item.dietaryTags.length > 0 && <p>{item.dietaryTags.map((t) => t.label).join(', ')}</p>}
              {item.allergenInfo === 'provided'
                ? (item.allergens.length > 0
                  ? <p><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                  : <p>No listed allergens.</p>)
                : <p>Allergen information not provided. Ask us before you order.</p>}
            </div>
          </div>
        </div>
      </div>
      {attempt > 0 && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem make-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
      <div className="make-foot">
        {wrap && sizes}
        <Stepper value={sel.quantity} max={item.maxQuantity} onChange={(n) => sel.selection.setQuantity(n)} label="Quantity" />
        <button type="submit" className="btn btn--big make-add"><span>Add to order</span>{total !== null && <span>{money(total, currency)}</span>}</button>
      </div>
    </form>
  );
}

export function Stepper({ value, max, onChange, onRemove, label, of }: { value: number; max?: number; onChange(n: number): void; onRemove?(): void; label: string; of?: string }) {
  const remove = value === 1 && !!onRemove; const suffix = of ? ` ${of}` : '';
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={remove ? `Remove${suffix}` : `One fewer${suffix}`} disabled={value <= 1 && !onRemove} onClick={() => (remove ? onRemove!() : onChange(value - 1))}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{remove ? <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /> : <path d="M4 10h12" />}</svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`One more${suffix}`} disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
      </button>
    </div>
  );
}
