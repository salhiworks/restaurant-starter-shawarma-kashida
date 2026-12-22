// The page about the letter: the restaurant's own name in Arabic, with a stroke the visitor can pull.
import { useState, type CSSProperties } from 'react';
import { useContent } from '../lib/content';
import { Link } from '../lib/router';
import { Photo } from './Food';
import { measure, Word } from './Word';

export function Letter() {
  const c = useContent(); const [pull, setPull] = useState(38);
  const word = c.text('brand.arabic').trim(); const spits = c.image('letter.image'); const k = measure(word || null);
  return (
    <div className="letter">
      <section className="pink letter-top" aria-labelledby="letter-h">
        <div className="letter-words"><h1 id="letter-h" className="h-big">{c.text('letter.title')}</h1><p className="lead">{c.text('letter.intro')}</p></div>
        {word && (
          <div className="pull" style={{ '--pull': pull / 100, '--sum': k.r + k.l } as CSSProperties}>
            <div className="pull-word"><Word word={word} /></div>
            <label className="pull-label"><span>Pull the letter</span><input type="range" min="0" max="100" value={pull} aria-valuetext={`${pull} percent of the window`} onChange={(e) => setPull(Number(e.target.value))} /></label>
          </div>
        )}
      </section>
      <ol className="parts">
        {c.list('letter.steps').map((s, i) => <li key={i}><h2 className="h-mid">{String(s.title ?? '')}</h2><p>{String(s.text ?? '')}</p></li>)}
      </ol>
      {spits && <div className="bleed"><Photo path={spits.path} w={spits.w} alt={spits.alt} sizes="100vw" /></div>}
      <div className="letter-end"><p className="lead">Now the other kind of long.</p><Link to="/menu" className="btn btn--big"><span>See the wraps</span></Link></div>
    </div>
  );
}
