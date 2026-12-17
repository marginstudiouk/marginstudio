import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { services } from '@/lib/servicesData';

import HomeCarousel from '../components/home/HomeCarousel';
import HomeIntro, { shouldPlayIntro, rememberIntro } from '../components/home/HomeIntro';
import '../components/home/home-exhibition.css';

export default function Home() {
  const projects = useMemo(() => services.map(service => ({
    id: service.slug,
    slug: service.slug,
    title: service.name,
    hero_image: service.image,
    placementDescription: service.shortDescription,
    hide_overlay: false,
  })), []);
  const paths = useMemo(() => new Map(
    projects.map(p => [p.id, `/services/${p.slug}`])
  ), [projects]);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [contracting, setContracting] = useState(false);
  const firstImage = useRef(null);
  const content = useRef(null);
  function finishIntro() { rememberIntro(); setContracting(false); setIntro(false); }
  useEffect(() => {
    if (!intro) return;
    const frame = content.current?.closest('.margin-site-home');
    if (!frame) return;
    frame.inert = true;
    return () => { frame.inert = false; };
  }, [intro]);
  return <>
    <div ref={content} className="margin-home-proposition">
      <h1>Design, marketing and publishing for the world of books.</h1>
      <p>We work with authors, publishers, and literary brands to help their books and brands reach the right readers through clear branding and focused marketing.</p>
    </div>
    <HomeCarousel projects={projects} paths={paths} intro={intro} contracting={contracting} firstImage={firstImage} />
    
    {intro && createPortal(<HomeIntro ready={true} heroImages={projects.slice(1, 4).map(p=>p.hero_image)} target={firstImage} targetUrl={projects[0]?.hero_image} onFinish={finishIntro} onContract={setContracting} />, document.body)}
  </>;
}
