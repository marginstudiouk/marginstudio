import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import HomeCarousel from '../components/home/HomeCarousel';
import HomeIntro, { shouldPlayIntro, rememberIntro } from '../components/home/HomeIntro';
import '../components/home/home-exhibition.css';

export default function Home() {
  const portfolio = useQuery({
    queryKey: ['portfolio'],
    queryFn: async () => {
      const { data, error } = await supabase.from('portfolio').select('*').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;
      return data || [];
    },
    retry: false,
  });
  const projects = useMemo(() => (portfolio.data || []).filter(p => p.cover_image_url && p.slug).slice(0, 12).map(p => ({
    ...p, title: p.name, client_name: p.client, hero_image: p.cover_image_url, logo_url: null, hide_overlay: false,
  })), [portfolio.data]);
  const paths = useMemo(() => new Map(projects.map(p => [p.id, `/case-studies/${p.slug}`])), [projects]);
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
      <p>We work with authors, publishers and bookish brands.</p>
    </div>
    <HomeCarousel projects={projects} paths={paths} intro={intro} contracting={contracting} firstImage={firstImage} />
    {!projects.length && <div className="margin-home-fallback">{portfolio.isPending ? <span role="status">Loading selected work…</span> : <Link to="/services">Explore our services</Link>}</div>}
    {intro && createPortal(<HomeIntro ready={!portfolio.isPending} heroImages={projects.slice(1, 4).map(p=>p.hero_image)} target={firstImage} targetUrl={projects[0]?.hero_image} onFinish={finishIntro} onContract={setContracting} />, document.body)}
  </>;
}
