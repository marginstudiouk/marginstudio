import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import ServiceExamples from '@/components/case-studies/ServiceExamples';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import {services} from '@/lib/servicesData';
import {usePackages} from '@/lib/usePackages';
import './audience-journey.css';
const desktopQuery='(min-width:761px) and (min-height:541px)';
const motionQuery='(prefers-reduced-motion: reduce)';
const order=['editing-proofreading','book-covers','typesetting-layout','publishing-platform-support','campaigns','social-media','email-marketing','branding','websites'];
const audiences={authors:{title:'Authors',slugs:order},publishers:{title:'Publishers',slugs:order},'bookish-brands':{title:'Bookish brands',slugs:['branding','websites','campaigns','social-media','email-marketing']}};
const introductions={
 authors:{heading:'Services for authors',lead:'Creative, marketing and publishing support for independent and traditionally published authors.',copy:"Whether you're preparing a manuscript for publication, launching a new book or building your readership, our services are designed around the work rather than a fixed formula."},
 publishers:{heading:'Services for publishers',lead:'Creative, marketing and publishing support for independent presses, imprints and publishing houses.',copy:'We work with publishing teams on editorial and book production, cover design, title campaigns, publisher branding and websites. Commission support for individual titles or ongoing work across your list.'},
 'bookish-brands':{heading:'Services for bookish brands',lead:'Branding, websites and marketing for businesses in the book industry.',copy:'We bring specialist publishing industry experience to creative and digital projects for bookshops, literary agencies, festivals and publishing platforms, helping you reach readers and develop your business.'}
};
const bySlug=new Map(services.map(s=>[s.slug,s]));
const productPrice=p=>p.sold_out?'Sold out':p.is_free?'Free':Array.isArray(p.variants)&&p.variants.length?'From £'+Math.min(...p.variants.map(v=>Number(v.price)||0)):'£'+p.price;
export default function AudienceJourney({audience='authors'}){
 const config=audiences[audience];
 const {data:packages=[],isError:packageError}=usePackages();
 const {data:products=[],isError,isLoading}=useQuery({queryKey:['products'],queryFn:async()=>{const {data,error}=await supabase.from('products').select('*').order('created_at',{ascending:false});if(error)throw error;return data||[];},enabled:audience==='authors'});
 useEffect(()=>{const previous=document.title;const meta=document.querySelector('meta[name="description"]');const old=meta?.content;if(meta)meta.content=introductions[audience].lead+" "+introductions[audience].copy;document.title=`${config.title} | Publishing, design and marketing services | MARGIN Studio`;return()=>{document.title=previous;if(meta)meta.content=old||"";};},[config.title,audience]);
 const stages=config.slugs.map(slug=>{const s=bySlug.get(slug);return {name:s.name,copy:s.shortDescription,image:s.image,to:`/services/${slug}`,cta:'Explore service',service:s};});
 stages.push(...packages.filter(p=>p.audiences.includes(audience)).map(p=>({name:p.name,copy:p.description,price:`${p.price} ${p.cadence}`,image:p.image_url||bySlug.get(p.service_slug)?.image,to:`/contact?package=${encodeURIComponent(p.slug)}`,cta:'Request package',package:p})));
 if(audience==='authors'){

  stages.push(...products.filter(p=>p.slug&&!p.is_free).map(p=>({name:p.name,copy:p.short_description,price:productPrice(p),image:p.cover_image_url,to:`/product/${p.slug}`,cta:'View product',product:true})));
  stages.push(...products.filter(p=>p.is_free&&p.slug).map(p=>({name:p.name,copy:p.short_description,price:'Free',image:p.cover_image_url,to:'/resources',cta:'View resources',product:true})));
  if(isLoading||isError||!products.some(p=>!p.is_free)) stages.push({name:'Shop',copy:'Structured systems, kits, and templates built to help authors market their books with clarity and consistency.',to:'/shop',cta:'Browse shop'});
  if(isLoading||isError||!products.some(p=>p.is_free)) stages.push({name:'Resources',copy:'A small library of free tools, templates, and guides for authors.',to:'/resources',cta:'Explore resources'});
 }
 return <Journey key={audience} stages={stages} title={config.title} intro={introductions[audience]} packageError={packageError}/>;
}
function Journey({stages:items,title,intro,packageError}){
  const stages=[{name:intro.heading,intro:true},...items];
  const previews=items.filter(s=>s.service);
  const {search}=useLocation();
  const [preview,setPreview]=useState(0);
  const [paused,setPaused]=useState(false);
  const [active,setActive]=useState(0);
  const track=useRef(null);
  const screens=useRef([]);

  useEffect(()=>{
    if(active!==0||paused||previews.length<2||window.matchMedia(motionQuery).matches)return;
    const timer=setInterval(()=>setPreview(i=>(i+1)%previews.length),4500);
    return()=>clearInterval(timer);
  },[active,paused,previews.length]);
  function goTo(index,focus=false){
    const el=track.current;
    const target=screens.current[index];
    if(!el || !target || index<0 || index>=stages.length)return;
    const behavior=window.matchMedia(motionQuery).matches?'auto':'smooth';
    if(window.matchMedia(desktopQuery).matches){
      el.scrollTo({left:index*el.clientWidth,behavior});
    }else{
      target.scrollIntoView({block:'start',behavior});
    }
    if(focus)target.focus({preventScroll:true});
  }

  useEffect(()=>{
    const el=track.current;
    if(!el)return;
    let frame=0, lastWheel=-Infinity, wheelTotal=0, consumed=false;
    const desktop=window.matchMedia(desktopQuery);
    function sync(){
      frame=0;
      if(desktop.matches && el.clientWidth){
        setActive(Math.max(0,Math.min(stages.length-1,Math.round(el.scrollLeft/el.clientWidth))));
      }
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
    function wheel(event){
      if(!desktop.matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX)>Math.abs(event.deltaY) || !event.deltaY)return;
      // Let overflowing copy remain readable on smaller desktop displays.
      for(let node=event.target;node && node!==el;node=node.parentElement){
        if(!(node instanceof HTMLElement))continue;
        if(/auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight>node.clientHeight+2 &&
          (event.deltaY>0?node.scrollTop+node.clientHeight<node.scrollHeight-2:node.scrollTop>2))return;
      }
      event.preventDefault();
      const now=performance.now();
      if(now-lastWheel>200){wheelTotal=0;consumed=false;}
      lastWheel=now;
      if(consumed)return;
      wheelTotal+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?el.clientHeight:1);
      if(Math.abs(wheelTotal)<30)return;
      consumed=true;
      const current=Math.round(el.scrollLeft/el.clientWidth);
      goTo(Math.max(0,Math.min(stages.length-1,current+Math.sign(wheelTotal))));
    }
    function resize(){
      if(desktop.matches){
        const index=screens.current.findIndex(screen=>screen?.classList.contains('is-active'));
        el.scrollTo({left:Math.max(0,index)*el.clientWidth,behavior:'auto'});
        schedule();
      }
    }
    el.addEventListener('scroll',schedule,{passive:true});
    el.addEventListener('wheel',wheel,{passive:false});
    window.addEventListener('resize',resize);
    schedule();
    return ()=>{
      el.removeEventListener('scroll',schedule);
      el.removeEventListener('wheel',wheel);
      window.removeEventListener('resize',resize);
      cancelAnimationFrame(frame);
    };
  },[stages.length]);

  useEffect(()=>{
    const params=new URLSearchParams(search);
    const slug=params.get('service'), pkg=params.get('package');
    if(!slug&&!pkg)return;
    const index=stages.findIndex(stage=>pkg?stage.package?.slug===pkg:stage.service?.slug===slug);
    if(index<0)return;
    const frame=requestAnimationFrame(()=>{
      const el=track.current,target=screens.current[index];
      if(!el||!target)return;
      if(window.matchMedia(desktopQuery).matches)el.scrollTo({left:index*el.clientWidth,behavior:'instant'});
      else target.scrollIntoView({block:'start',behavior:'instant'});
      setActive(index);
    });
    return()=>cancelAnimationFrame(frame);
  },[search,stages.length]);

  function keyboard(event){
    if(!window.matchMedia(desktopQuery).matches)return;
    if(event.target!==event.currentTarget && !event.target.matches('.rolke-journey-screen'))return;
    const next={ArrowRight:active+1,ArrowLeft:active-1,Home:0,End:stages.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    goTo(Math.max(0,Math.min(stages.length-1,next)),true);
  }

  return <div className="studio-frame studio-services rolke-service-journey margin-audience-journey">

    <div className="rolke-journey-main">
      <div ref={track} className="rolke-journey-track" tabIndex={0} aria-label={`${title} services. Scroll horizontally or use the keyboard to explore.`} onKeyDown={keyboard}>
        {stages.map((stage,i)=><section key={`${stage.to}-${stage.name}`} ref={el=>{screens.current[i]=el;}} id={`studio-stage-${i}`} className={`rolke-journey-screen${active===i?' is-active':''}`} tabIndex={-1} aria-labelledby={`rolke-journey-title-${i}`}>
          {stage.intro?<>
            <div className="rolke-journey-copy-half"><div className="rolke-journey-copy">
              <h1 id={`rolke-journey-title-${i}`}>{intro.heading}</h1><p>{intro.lead}</p><p>{intro.copy}</p>
    {title === 'Authors' && stages.some(stage => stage.package) && (
      <button
        type="button"
        className="rolke-journey-cta"
        onClick={() => goTo(
          stages.findIndex(stage => stage.package), true
        )}
      >
        View packages
      </button>
    )}
    {packageError&&<p role="status">Current packages are temporarily unavailable. Please contact us for details.</p>}<Link className="rolke-journey-cta" to="/contact">Get in touch</Link>
            </div></div>
            <div className="margin-preview" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)}>
              {previews.map((p,j)=><button key={p.name} type="button" className={`margin-preview-slide${j===preview?' is-current':''}`} tabIndex={j===preview?0:-1} aria-hidden={j!==preview} onClick={()=>goTo(stages.indexOf(p),true)}><img src={p.image} alt=""/><span>{p.name}</span></button>)}
            </div>
          </>:<>
            <div className="rolke-journey-copy-half">{stage.service?<ServiceCopy stage={stage} index={i} packages={stages.filter(p=>p.package?.service_slug===stage.service.slug)} onPackage={p=>goTo(stages.indexOf(p),true)}/>:stage.package?<PackageCopy stage={stage} index={i}/>:<div className="rolke-journey-copy">
              <h2 id={`rolke-journey-title-${i}`}>{stage.name}</h2><p>{stage.copy}</p>{stage.price&&<p>{stage.price}</p>}<Link className="rolke-journey-cta" to={stage.to}>{stage.cta}</Link>
            </div>}</div>
            {stage.service?<ServiceExamples service={stage.service}/>:stage.package?<div className="rolke-journey-word-half margin-journey-image">{stage.image?<img src={stage.image} alt={stage.name} loading="lazy"/>:null}</div>:<Link className={`rolke-journey-word-half margin-journey-image${stage.product?' is-product':''}`} to={stage.to} aria-label={stage.name}>{stage.image?<img src={stage.image} alt={stage.name} loading="lazy"/>:<span>{stage.name}</span>}</Link>}
          </>}
          {i>0&&<button className="margin-journey-prev" type="button" onClick={()=>goTo(i-1,true)}>PREVIOUS</button>}
          <button className="margin-journey-next" type="button" onClick={()=>goTo((i+1)%stages.length,true)}>{i===stages.length-1?'BACK TO START':'NEXT'}</button>
        </section>)}
      </div>
    </div>
  </div>;
}

function ServiceCopy({stage,index,packages,onPackage}){
  const detail=useRef(null);
  const s=stage.service;
  function explore(){detail.current?.scrollIntoView({block:'start',inline:'nearest',behavior:window.matchMedia(motionQuery).matches?'auto':'smooth'});detail.current?.focus({preventScroll:true});}
  return <div className="margin-service-copy">
    <div className="rolke-journey-copy margin-service-introduction"><h2 id={`rolke-journey-title-${index}`}>{stage.name}</h2><p>{stage.copy}</p><button type="button" className="rolke-journey-cta" onClick={explore}>Explore service</button></div>
    <div ref={detail} tabIndex={-1} className="margin-service-long-copy"><h3>{s.name}</h3><p>{s.overview}</p>{s.process?.map(p=><section key={p.step}><h3>{p.step}</h3><p>{p.detail}</p></section>)}<h3>What you get</h3><p>{s.deliverables?.join(' · ')}</p><Link className="rolke-journey-cta" to="/contact">Get in touch</Link>{packages.map(p=><button key={p.package.slug} type="button" className="rolke-journey-cta" onClick={()=>onPackage(p)}>{p.name} · {p.price}</button>)}{s.related&&s.related.kind!=='package'&&<Link className="rolke-journey-cta" to={s.related.path}>{s.related.label}</Link>}</div>
  </div>;
}

function PackageCopy({stage,index}){
 const p=stage.package;
 return <div className="margin-service-copy"><div className="rolke-journey-copy margin-service-introduction"><h2 id={`rolke-journey-title-${index}`}>{p.name}</h2><p>{p.description}</p><p>{stage.price}</p>{p.availability==='limited'&&<p>Limited availability</p>}{p.availability==='unavailable'?<p>Currently unavailable</p>:<Link className="rolke-journey-cta" to={stage.to}>Request package</Link>}</div><div className="margin-service-long-copy"><h3>What's included</h3><ul className="space-y-2">{p.includes.map((item,i)=><li key={i}>{item}</li>)}</ul>{p.who_for&&<section><h3>Who it's for</h3><p>{p.who_for}</p></section>}{p.exclusions&&<section><h3>Exclusions</h3><p>{p.exclusions}</p></section>}{p.timescale&&<section><h3>Timescale</h3><p>{p.timescale}</p></section>}{p.note&&<p>{p.note}</p>}{p.availability!=='unavailable'&&<Link className="rolke-journey-cta" to={stage.to}>Request package</Link>}</div></div>;
}
