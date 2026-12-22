import { useEffect, useRef } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { isWrap, useArabic } from '../lib/dishes';
import { itemImage } from '../lib/images';
import { Make } from './Make';
import { Word } from './Word';

export function Close({ onClick }: { onClick(): void }) {
  return (
    <button type="button" className="close" aria-label="Close" onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" /></svg>
    </button>
  );
}

/** One dish and its choices, over the page. */
export function DishWindow({ item, currency, onClose }: { item: MenuItem; currency: string; onClose(did: boolean): void }) {
  const ref = useRef<HTMLDialogElement>(null); const did = useRef(false); const arabic = useArabic();
  useEffect(() => { ref.current?.showModal(); }, []);
  const wrap = isWrap(item); const word = arabic(item.name);
  return (
    <dialog ref={ref} className={`window ${wrap ? 'window--wrap' : itemImage(item) ? 'window--dish' : 'window--plain'}`} aria-labelledby="dish-h"
      onClose={() => onClose(did.current)} onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <Close onClick={() => ref.current?.close()} />
      <Make item={item} currency={currency} onDone={() => { did.current = true; ref.current?.close(); }}
        head={<><h2 id="dish-h" className="h-big">{item.name}</h2>{wrap && word && <Word word={word} className="window-word" sag={16} />}{item.description && <p className="window-text">{item.description}</p>}</>} />
    </dialog>
  );
}
