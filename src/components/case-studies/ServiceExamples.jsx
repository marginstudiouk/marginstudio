import {useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import './service-gallery.css';
export default function ServiceExamples({service}) {
 const {data:portfolio=[]}=useQuery({queryKey:['portfolio'],queryFn:async()=>{const {data,error}=await supabase.from('portfolio').select('*').order('created_at',{ascending:false});if(error)throw error;return data||[];}});
 const projects=portfolio.filter(p=>p.service_type===service.slug&&p.slug&&p.cover_image_url).map(p=>({...p,hero_image:p.cover_image_url,client_name:p.client,title:p.name}));
 const paths=new Map(projects.map(p=>[p.id,`/case-studies/${p.slug}`]));
 return projects.length?<ServiceGallery key={JSON.stringify(projects.map(p=>[p.id,p.hero_image]))} projects={projects} paths={paths}/>:<div className="rolke-journey-word-half margin-journey-image"><img src={service.image} alt={service.name}/></div>;
}
function ServiceGallery({projects,paths}){
  const galleryRef=useRef(null);
  const count=projects.length;
  useEffect(()=>{
    const gallery=galleryRef.current;
    if(!gallery || count<2) return;
    const motion=window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let hovering=false, timer, frame, duplicate=null;
    const index=()=>Math.min(count-1,Math.max(0,Math.round(gallery.scrollLeft/(gallery.clientWidth||1))));
    function restoreWrap(){
      if(duplicate){
        const width=gallery.clientWidth||1;
        const reachedFirst=gallery.scrollLeft >= (count-.5)*width;
        gallery.scrollLeft=reachedFirst?0:(count-1)*width;
        duplicate.remove(); duplicate=null;
      }
      gallery.style.removeProperty('scroll-snap-type');
    }
    function cancel(){window.clearTimeout(timer);window.cancelAnimationFrame(frame);restoreWrap();}
    function advance(){
      if(!hovering || document.hidden || !motion.matches) return;
      const width=gallery.clientWidth;
      if(!width)return;
      const next=index()+1;
      gallery.style.scrollSnapType='none';
      // The temporary first slide makes the last-to-first transition travel forwards.
      // It is never part of the lightbox, the upload list or keyboard navigation.
      if(next===count){
        duplicate=gallery.firstElementChild.cloneNode(true);
        duplicate.setAttribute('aria-hidden','true');
        duplicate.inert=true;
        gallery.appendChild(duplicate);
      }
      const from=gallery.scrollLeft, to=next*width;
      const start=performance.now();
      function tick(now){
        if(!motion.matches || gallery.clientWidth!==width){cancel();return;}
        const t=Math.min(1,(now-start)/850);
        gallery.scrollLeft=from+(to-from)*(1-Math.pow(1-t,3));
        if(t<1) frame=window.requestAnimationFrame(tick);
        else {
          if(duplicate){gallery.scrollLeft=0;duplicate.remove();duplicate=null;}
          gallery.style.removeProperty('scroll-snap-type');
          if(hovering) {
            const video=gallery.children[index()]?.querySelector('video');
            const hold=video ? Math.max(3000,Math.min(15000,(Number.isFinite(video.duration)?video.duration:8)*1000)) : 3000;
            timer=window.setTimeout(advance,hold);
          }
        }
      }
      frame=window.requestAnimationFrame(tick);
    }
    function enter(e){
      if(e.pointerType!=='mouse' || !motion.matches || hovering) return;
      hovering=true;
      if(gallery.style.scrollSnapType==='none') return;
      window.clearTimeout(timer);
      advance();
    }
    function leave(){hovering=false;window.clearTimeout(timer);}
    function manual(){cancel();if(hovering) timer=window.setTimeout(advance,3000);}
    function visibility(){if(document.hidden){leave();cancel();}}
    function motionChange(){if(!motion.matches){leave();cancel();}}
    gallery.addEventListener('pointerenter',enter);
    gallery.addEventListener('pointerleave',leave);
    gallery.addEventListener('wheel',manual,{passive:true});
    document.addEventListener('visibilitychange',visibility);
    motion.addEventListener('change',motionChange);
    return ()=>{leave();cancel();gallery.removeEventListener('pointerenter',enter);gallery.removeEventListener('pointerleave',leave);gallery.removeEventListener('wheel',manual);document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',motionChange);};
  },[count]);

  function galleryKey(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();const g=galleryRef.current;if(!g)return;
    g.dispatchEvent(new Event('wheel'));
    const next=Math.max(0,Math.min(count-1,Math.round(g.scrollLeft/g.clientWidth)+(e.key==='ArrowRight'?1:-1)));
    g.scrollTo({left:next*g.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  if(!count)return null;
  return <section className="portfolio-gallery-panel service-gallery-panel" aria-label="Related projects">
    <div className="portfolio-gallery-scroll" ref={galleryRef} tabIndex={0} onKeyDown={galleryKey} aria-label="Browse related projects horizontally">
      {projects.map((p,i)=><div className="portfolio-gallery-slide" key={p.id}><Link className="service-gallery-link" to={paths.get(p.id)} aria-label={`View ${p.client_name||p.title} project`}><img src={p.hero_image} alt={`${p.client_name||p.title} project`} loading="eager" fetchPriority={i===0?'high':'low'}/><span className="service-gallery-caption">{p.client_name||p.title}{p.placementDescription&&<small className="block">{p.placementDescription}</small>}</span></Link></div>)}
    </div>
  </section>;
}
