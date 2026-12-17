import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';

export default function HomeCarousel({projects,paths,intro,contracting,firstImage}) {
  const strip=useRef(null), firstGroup=useRef(null);
  const pausedByPointer=useRef(false), focused=useRef(false), touching=useRef(false);
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused,setPaused]=useState(false);
  const key=projects.map(p=>p.id).join(',');
  useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  useEffect(()=>{if(strip.current)strip.current.scrollLeft=0;},[key]);
  useEffect(()=>{
    if(intro||reduced||paused||!projects.length)return;
    let frame,last=0,position=0,lastWritten=-1;
    function tick(now){
      const el=strip.current, width=firstGroup.current?.getBoundingClientRect().width||0;
      const dt=last?Math.min(now-last,40):0;last=now;
      if(el&&width&& !pausedByPointer.current&&!focused.current&&!touching.current&&!document.hidden){
        if(lastWritten<0||Math.abs(el.scrollLeft-lastWritten)>1)position=el.scrollLeft;
        position=(position+dt*.035)%width;
        el.scrollLeft=position;lastWritten=el.scrollLeft;
      }else lastWritten=-1;
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[intro,reduced,paused,key,projects.length]);
  if(!projects.length)return null;
  const copies=reduced?1:Math.max(3,Math.ceil(12/projects.length)+2);
  return <section className="margin-home-exhibition" aria-label="Selected projects">
    <div className="margin-home-strip" ref={strip} onPointerEnter={e=>{if(e.pointerType==='mouse')pausedByPointer.current=true;}} onPointerLeave={()=>{pausedByPointer.current=false;}} onTouchStart={()=>{touching.current=true;}} onTouchEnd={()=>{touching.current=false;}} onTouchCancel={()=>{touching.current=false;}} onFocusCapture={()=>{focused.current=true;}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))focused.current=false;}}>
      {Array.from({length:copies},(_,g)=><div className="margin-home-group" key={g} ref={g===0?firstGroup:undefined} aria-hidden={g>0?true:undefined}>
        {projects.map((p,i)=>{const name=p.client_name||p.title;const first=g===0&&i===0;return <Link key={p.id} to={paths.get(p.id)||`/case-studies/${p.slug}`} className="margin-home-tile" tabIndex={g>0?-1:0} aria-label={`View ${name}${p.placementDescription?': '+p.placementDescription:''}`}>
          <img className="margin-home-photo" ref={first?firstImage:undefined} src={p.hero_image} alt={g===0?`${name} ${p.title&&p.title!==name?p.title:'project'} by MARGIN Studio`:''} width="600" height="600" loading={g===0?'eager':'lazy'} style={first&&contracting?{visibility:'hidden'}:undefined}/>
          {!p.hide_overlay && <span className="margin-home-overlay" style={first&&intro?{visibility:'hidden'}:undefined}>{p.logo_url?<img src={p.logo_url} alt=""/>:<span>{name}</span>}</span>}
        </Link>;})}
      </div>)}
    </div>
    {!reduced && <button type="button" className="margin-home-motion" onClick={()=>setPaused(p=>!p)} aria-label={paused?'Resume project movement':'Pause project movement'}>{paused?'Play':'Pause'}</button>}
  </section>;
}
