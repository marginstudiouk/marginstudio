import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';
import ReactMarkdown from 'react-markdown';
import './case-study-portfolio.css';

function isProjectVideo(url) { return typeof url === 'string' && /\.(mp4|webm)(?:[?#]|$)/i.test(url); }

export default function CaseStudy() {
  const {slug}=useParams();
  const {data:portfolio=[],isPending,isError}=useQuery({queryKey:['portfolio'],queryFn:async()=>{
    const {data,error}=await supabase.from('portfolio').select('*').order('created_at',{ascending:false}).limit(100);
    if(error)throw error;return data||[];
  }});
  const item=portfolio.find(p=>p.slug===slug);
  const matching=portfolio.filter(p=>p.slug && p.service_type===item?.service_type);
  const index=matching.findIndex(p=>p.id===item?.id);
  const nextPath=index>=0&&matching.length>1?`/case-studies/${matching[(index+1)%matching.length].slug}`:null;
  if(isPending||isError||!item)return <div className="margin-case-unavailable"><p>{isPending?'Loading case study…':isError?'Case study temporarily unavailable.':'Case study not found.'}</p><Link to="/authors">Explore services</Link></div>;
  const project={...item,title:item.name,client_name:item.client};
  return <ProjectView key={item.id} project={project} nextPath={nextPath}/>;
}
function Lightbox({ images,index,setIndex,onClose }) {
  const dialog=useRef(null);
  useEffect(()=>{const el=dialog.current;if(!el)return;el.showModal();return()=>{if(el.open)el.close();};},[]);
  function move(delta){setIndex(i=>(i+delta+images.length)%images.length);}
  return <dialog className="margin-case-lightbox" ref={dialog} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}} onKeyDown={e=>{if(e.target instanceof HTMLVideoElement)return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);}} aria-label="Full screen project gallery">
    <button type="button" className="margin-case-lightbox-close" onClick={onClose} autoFocus>CLOSE ×</button>
    {isProjectVideo(images[index]) ? <video key={images[index]} src={images[index]} controls playsInline preload="metadata" aria-label={`Project video ${index+1} of ${images.length}`} /> : <img src={images[index]} alt={`Project image ${index+1} of ${images.length}`} />}
    {images.length>1 && <div className="margin-case-lightbox-controls"><button type="button" onClick={()=>move(-1)}>PREVIOUS</button><button type="button" onClick={()=>move(1)}>NEXT</button></div>}
  </dialog>;
}
function ProjectView({project,nextPath}) {
  const caseStudy=[project.excerpt,project.content].filter(Boolean).join("\n\n");
  const [wide,setWide]=useState(false);
  const [reading,setReading]=useState(false);
  const [copyOverflows,setCopyOverflows]=useState(false);
  const copyRef=useRef(null);
  const descriptionRef=useRef(null);
  useEffect(()=>{
    const box=copyRef.current, description=descriptionRef.current;
    if(!box || !description) return;
    let active=true;
    const measure=()=>{if(active && box.clientHeight>0) setCopyOverflows(description.scrollHeight>box.clientHeight+1);};
    const observer=new ResizeObserver(measure);
    observer.observe(box);observer.observe(description);
    document.fonts?.ready.then(measure);
    measure();
    return ()=>{active=false;observer.disconnect();};
  },[project.id,caseStudy,wide]);
  useEffect(()=>{
    function reset(event){if(event.persisted){setReading(false);if(copyRef.current)copyRef.current.scrollTop=0;}}
    window.addEventListener('pageshow',reset);
    return ()=>window.removeEventListener('pageshow',reset);
  },[]);
  function toggleReading(){
    if(reading && copyRef.current) copyRef.current.scrollTop=0;
    setReading(v=>!v);
  }
  const [lightbox,setLightbox]=useState(null);
  const lastImage=useRef(null);
  const galleryRef=useRef(null);
  const images=useMemo(()=>{
    return [...new Set([project.cover_image_url,...(Array.isArray(project.gallery_urls)?project.gallery_urls:[])].filter(Boolean))];
  },[project]);
  // Advance immediately on hover, looping forwards through the uploaded images.
  useEffect(()=>{
    const gallery=galleryRef.current;
    if(!gallery || images.length<2 || lightbox!==null) return;
    const motion=window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let hovering=false, timer, frame, duplicate=null;
    const index=()=>Math.min(images.length-1,Math.max(0,Math.round(gallery.scrollLeft/(gallery.clientWidth||1))));
    function restoreWrap(){
      if(duplicate){
        const width=gallery.clientWidth||1;
        const reachedFirst=gallery.scrollLeft >= (images.length-.5)*width;
        gallery.scrollLeft=reachedFirst?0:(images.length-1)*width;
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
      if(next===images.length){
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
  },[images.length,lightbox,wide]);
  // Play only the visible video preview, silently. Full screen offers playback controls.
  useEffect(()=>{
    const gallery=galleryRef.current;
    if(!gallery) return;
    const videos=Array.from(gallery.querySelectorAll('video'));
    if(!videos.length) return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const visible=new Set();
    const sync=()=>{
      for(const video of videos){
        if(visible.has(video) && !document.hidden && lightbox===null && !motion.matches){
          video.muted=true;
          video.play().catch(()=>{});
        } else video.pause();
      }
    };
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting && entry.intersectionRatio>=.85) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      sync();
    },{root:gallery,threshold:[0,.85,1]});
    videos.forEach(video=>observer.observe(video));
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    return ()=>{observer.disconnect();videos.forEach(video=>video.pause());document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);};
  },[images,lightbox,wide]);
  function galleryKey(e){
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    const gallery=galleryRef.current;
    if(!gallery)return;
    // Native focus/scroll behaviour is retained for Tab and touch swiping.
    gallery.dispatchEvent(new Event('wheel'));
    const next=Math.max(0,Math.min(images.length-1,Math.round(gallery.scrollLeft/gallery.clientWidth)+(e.key==='ArrowRight'?1:-1)));
    gallery.scrollTo({left:next*gallery.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function closeLightbox(){setLightbox(null);requestAnimationFrame(()=>lastImage.current?.focus());}
  return <div className={`margin-case-view${wide?' is-wide':''}`}>
    <div className="margin-case-project-main">
      <section className="margin-case-gallery-panel" aria-label="Project images">
        <div className="margin-case-gallery-scroll" ref={galleryRef} tabIndex={0} onKeyDown={galleryKey} aria-label="Browse project images horizontally">
          {images.map((url,i)=><div key={`${url}-${i}`} className="margin-case-gallery-slide">
            <button type="button" aria-label={`Open ${isProjectVideo(url)?'video':'image'} ${i+1} full screen`} onClick={e=>{lastImage.current=e.currentTarget;setLightbox(i);}}>{isProjectVideo(url) ? <video src={url} muted loop playsInline preload="metadata" aria-hidden="true"/> : <img src={url} alt={`${project.title}, image ${i+1}`} loading="eager" fetchPriority={i===0?'high':'low'}/>}</button>
          </div>)}
        </div>
        <div className="margin-case-gallery-bottom"><Link to={project.service_type?`/services/${encodeURIComponent(project.service_type)}`:"/authors"}>BACK TO SERVICES</Link>{wide && <button className="margin-case-restore-mobile" type="button" aria-expanded={false} aria-controls="project-information" onClick={()=>setWide(false)}>SHOW DETAILS</button>}</div>
      </section>
      <section id="project-information" className="margin-case-project-info" aria-hidden={wide} ref={el=>{if(el)el.inert=wide;}}>
        <div className="margin-case-project-title"><h1><span>{project.title}</span></h1>{project.client_name && project.client_name!==project.title && <p>{project.client_name}</p>}</div>
        <div id={`project-copy-${project.id}`} ref={copyRef} className={`margin-case-project-copy${reading?' is-reading':''}`} tabIndex={reading?0:undefined}>
          <div ref={descriptionRef} className="margin-case-project-description"><ReactMarkdown>{caseStudy}</ReactMarkdown><h2>Work with us</h2><p>Tell us about your project and we'll let you know how we can help.</p><Link className="margin-case-contact" to="/contact">Get in touch</Link></div>

        </div>
        <div className="margin-case-project-reading">{(copyOverflows || reading) && <button type="button" aria-expanded={reading} aria-controls={`project-copy-${project.id}`} onClick={toggleReading}>{reading?'READ LESS':'READ MORE'}</button>}</div>
        <div className="margin-case-project-bottom"><button type="button" aria-expanded={true} aria-controls="project-information" onClick={()=>setWide(true)}>HIDE DETAILS</button>{nextPath && <Link to={nextPath}>NEXT PROJECT</Link>}</div>
      </section>
      {wide && (
        <button
          className="margin-case-restore-strip"
          type="button"
          aria-expanded={false}
          aria-controls="project-information"
          onClick={()=>setWide(false)}
        >
          SHOW DETAILS
        </button>
      )}
    </div>
    {lightbox!==null && <Lightbox images={images} index={lightbox} setIndex={setLightbox} onClose={closeLightbox}/>}
  </div>;
}
