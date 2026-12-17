import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { shouldPlayIntro, rememberIntro } from '../components/home/HomeIntro';
import '../components/home/home-exhibition.css';
import '../components/home/home-split.css';

const audiences = [
  { name: 'Authors', to: '/authors', tone: 'citron', text: 'Professional editorial support to help prepare your manuscript for publication. Custom book cover design, author websites and book marketing for independent and traditionally published authors.' },
  { name: 'Publishers', to: '/publishers', tone: 'citron', text: 'Editorial support, book design and production for publishing teams. Strategic launch and ongoing marketing campaigns built around your book and readership.' },
  { name: 'Bookish brands', to: '/bookish-brands', tone: 'citron', text: 'Branding, websites and focused marketing for bookshops, literary agencies, festivals and other book businesses.' },
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
    if (reduce) finish();
    return () => window.clearTimeout(timer);
  }, [intro, reduce]);
  useEffect(() => {
    if (intro || hover || focused || paused || reduce) return;
    const timer = window.setInterval(() => setActive(i => (i + 1) % audiences.length), 6500);
    return () => window.clearInterval(timer);
  }, [intro, hover, focused, paused, reduce]);
  return <>
    <section className="margin-split-home" aria-label="MARGIN Studio">
      <div className="margin-split-copy">
        <h1>Written the book?<br />Find your <span>readers</span></h1>
        <p>We work with authors, publishers, and literary brands to help their books and brands reach the right readers through clear branding and focused marketing.</p>
      </div>
      <section className="margin-split-audiences" aria-label="Who we work with"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
        onKeyDown={e => { if (e.key === 'Escape') setPaused(p => !p); }}>
        <div className="margin-split-panels" style={/** @type {import('react').CSSProperties} */ ({'--audience-active': active})}>
          {audiences.map((audience, i) => <Link key={audience.name} className={`margin-colour-panel ${audience.tone}`} to={audience.to} tabIndex={reduce || i === active ? 0 : -1} aria-hidden={!reduce && i !== active ? true : undefined}>
            <div className="margin-colour-copy"><h2>{audience.name}</h2><p>{audience.text}</p>
    <span className="margin-audience-pill">
      {{
        'Authors': 'Explore author services',
        'Publishers': 'Explore publisher services',
        'Bookish brands': 'Explore bookish brand services'
      }[audience.name]}
    </span></div>
          </Link>)}
        </div>
      </section>
    </section>
    {intro && createPortal(<div className="margin-intro margin-split-intro" aria-hidden="true"><div className="margin-intro-logo"><span className="margin-intro-wordmark" /></div></div>, document.body)}
  </>;
}
