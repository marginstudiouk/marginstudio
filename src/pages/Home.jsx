import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { shouldPlayIntro, rememberIntro } from '../components/home/HomeIntro';
import '../components/home/home-exhibition.css';
import '../components/home/home-split.css';

const audiences = [
  { name: 'Authors', image: 'book-covers', to: '/authors' },
  { name: 'Publishers', image: 'typesetting-layout', to: '/services' },
  { name: 'Bookish brands', image: 'branding', to: '/services' },
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!intro) return;
    const finish = () => { rememberIntro(); setIntro(false); };
    const timer = window.setTimeout(finish, 1200);
    const key = e => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', key);
    if (reduce) finish();
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', key); };
  }, [intro, reduce]);
  useEffect(() => {
    if (intro || paused || hover || focused || reduce) return;
    const timer = window.setInterval(() => setActive(i => (i + 1) % audiences.length), 6500);
    return () => window.clearInterval(timer);
  }, [intro, paused, hover, focused, reduce]);
  return <>
    <section className="margin-split-home" aria-label="MARGIN Studio">
      <div className="margin-split-copy">
        <h1>Written the book?<br />Find your <span>readers</span></h1>
        <p>We work with authors, publishers, and literary brands to help their books and brands reach the right readers through clear branding and focused marketing.</p>
      </div>
      <section className="margin-split-audiences" aria-label="Who we work with" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
        <div className="margin-split-panels">
          {audiences.map((audience, i) => <article key={audience.name} className="margin-split-panel" hidden={active !== i}>
            <Link className="margin-split-audience-link" to={audience.to}>
              <img className="margin-split-image" src={`/images/services/${audience.image}.webp`} alt="" />
              <h2>{audience.name}</h2>
            </Link>
          </article>)}
        </div>
        <div className="margin-split-controls">
          <div className="margin-split-select" aria-label="Choose an audience">{audiences.map((audience, i) => <button key={audience.name} type="button" aria-pressed={active === i} onClick={() => { setActive(i); setPaused(true); }} aria-label={`Show ${audience.name}`}><span aria-hidden="true" /></button>)}</div>
          {!reduce && <button className="margin-split-pause" type="button" onClick={() => setPaused(p => !p)}>{paused ? 'Play' : 'Pause'}</button>}
        </div>
      </section>
    </section>
    {intro && createPortal(<div className="margin-intro margin-split-intro" aria-hidden="true"><div className="margin-intro-logo"><span className="margin-intro-wordmark" /></div></div>, document.body)}
  </>;
}
