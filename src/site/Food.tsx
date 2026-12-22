// The food: a picture of the menu, and a wrap drawn from its layers as it is made.
import { picture } from '../lib/images';
import type { Layer } from '../lib/dishes';

export function Photo({ path, w, alt = '', sizes, className, eager, first, onGone }: { path: string; w?: number; alt?: string; sizes: string; className?: string; eager?: boolean; first?: boolean; onGone?(): void }) {
  const p = picture({ path, w });
  if (!p) return null;
  return (
    <picture>
      {p.avifSrcSet && <source type="image/avif" srcSet={p.avifSrcSet} sizes={sizes} />}
      <img src={p.src} srcSet={p.srcSet} sizes={sizes} alt={alt} className={className} draggable={false}
        loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={first ? 'high' : undefined} onError={onGone} />
    </picture>
  );
}
/** A cut-out stands on a line; a photograph with a background (a JPEG the owner added) is framed. */
export const isCutout = (path: string) => !/\.jpe?g$/i.test(path);

/** Every layer is the same canvas, so they lie on each other without being placed. */
export function Wrap({ layers, sizes, eager, className = '' }: { layers: Layer[]; sizes: string; eager?: boolean; className?: string }) {
  return (
    <span className={`wrap ${className}`} aria-hidden="true">
      {layers.map((l) => <span key={`${l.file}-${l.half ?? ''}`} className={`layer${l.half ? ` layer--${l.half}` : ''}${l.place ? ` layer--${l.place}` : ''}`}><Photo path={`photos/layer-${l.file}.png`} sizes={sizes} eager={eager} /></span>)}
    </span>
  );
}
