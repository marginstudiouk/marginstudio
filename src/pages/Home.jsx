import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { services } from '@/lib/servicesData';
import { shouldPlayIntro, rememberIntro } from '../components/home/HomeIntro';
import '../components/home/home-exhibition.css';
import '../components/home/home-split.css';

const audiences = [
  { name: 'Authors', image: 'book-covers', text: 'Professional editorial support to help prepare your manuscript for publication. Custom book cover design, author websites and book marketing for independent and traditionally published authors.', slugs: ['editing-proofreading', 'book-covers', 'websites', 'publishing-platform-support'], extra: { to: '/shop', label: 'Shop author resources' } },
  { name: 'Publishers', image: 'typesetting-layout', text: 'Editorial support, book design and production for publishing teams. Strategic launch and ongoing marketing campaigns built around your book and readership.', slugs: ['typesetting-layout', 'campaigns', 'book-covers', 'editing-proofreading'] },
  { name: 'Bookish brands', image: 'branding', text: 'Branding, websites and focused marketing for bookshops, literary agencies, festivals and other book businesses.', slugs: ['branding', 'websites', 'social-media', 'email-marketing'] },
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
        <h1>Design, marketing and publishing for the world of books.</h1>
        <p>We work with authors, publishers, and literary brands to help their books and brands reach the right readers through clear branding and focused marketing.</p>
        <div className="margin-split-links"><Link to="/services">Work with us</Link><Link to="/resources">Explore resources</Link></div>
      </div>
      <section className="margin-split-audiences" aria-label="Who we work with" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
        <div className="margin-split-panels">
          {audiences.map((audience, i) => <article key={audience.name} className="margin-split-panel" hidden={active !== i}>
            <img className="margin-split-image" src={`/images/services/${audience.image}.webp`} alt="" />
            <div className="margin-split-panel-copy">
              <h2>{audience.name === 'Authors' ? <Link to="/authors">{audience.name}</Link> : audience.name}</h2>
              <p>{audience.text}</p>
              <div className="margin-split-service-links">{audience.slugs.map(slug => { const service = services.find(s => s.slug === slug); return service && <Link key={slug} to={`/services/${slug}`}>{service.name}</Link>; })}{audience.extra && <Link to={audience.extra.to}>{audience.extra.label}</Link>}</div>
            </div>
          </article>)}
        </div>
        <div className="margin-split-controls">
          <div className="margin-split-select" aria-label="Choose an audience">{audiences.map((audience, i) => <button key={audience.name} type="button" aria-pressed={active === i} onClick={() => { setActive(i); setPaused(true); }}>{audience.name}</button>)}</div>
          {!reduce && <button className="margin-split-pause" type="button" onClick={() => setPaused(p => !p)}>{paused ? 'Play' : 'Pause'}</button>}
        </div>
      </section>
    </section>
    {intro && createPortal(<div className="margin-intro margin-split-intro" aria-hidden="true"><div className="margin-intro-logo"><span className="margin-intro-wordmark" /></div></div>, document.body)}
  </>;
}
