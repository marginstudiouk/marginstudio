import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import {services} from '@/lib/servicesData';
import {packages} from '@/lib/packagesData';
import './audience-journey.css';
const desktopQuery='(min-width:761px) and (min-height:541px)';
const motionQuery='(prefers-reduced-motion: reduce)';
const order=['editing-proofreading','book-covers','typesetting-layout','publishing-platform-support','campaigns','social-media','email-marketing','branding','websites'];
const audiences={authors:{title:'Authors',slugs:order},publishers:{title:'Publishers',slugs:order},'bookish-brands':{title:'Bookish brands',slugs:['branding','websites','campaigns','social-media','email-marketing']}};
const bySlug=new Map(services.map(s=>[s.slug,s]));
const productPrice=p=>p.sold_out?'Sold out':p.is_free?'Free':Array.isArray(p.variants)&&p.variants.length?'From £'+Math.min(...p.variants.map(v=>Number(v.price)||0)):'£'+p.price;
export default function AudienceJourney({audience='authors'}){
 const config=audiences[audience];
 const {data:products=[],isError,isLoading}=useQuery({queryKey:['products'],queryFn:async()=>{const {data,error}=await supabase.from('products').select('*').order('created_at',{ascending:false});if(error)throw error;return data||[];},enabled:audience==='authors'});
 useEffect(()=>{const previous=document.title;document.title=`${config.title} | Publishing, design and marketing services | MARGIN Studio`;return()=>{document.title=previous;};},[config.title]);
 const stages=config.slugs.map(slug=>{const s=bySlug.get(slug);return {name:s.name,copy:s.shortDescription,image:s.image,to:`/services/${slug}`,cta:'Explore service'};});
 if(audience==='authors'){
  stages.push(...packages.map(p=>({name:p.name,copy:p.description,price:`${p.price} ${p.cadence}`,image:bySlug.get(p.service.slug)?.image,to:`/packages/${p.slug}`,cta:'View package'})));
  stages.push(...products.filter(p=>p.slug&&!p.is_free).map(p=>({name:p.name,copy:p.short_description,price:productPrice(p),image:p.cover_image_url,to:`/product/${p.slug}`,cta:'View product',product:true})));
  stages.push(...products.filter(p=>p.is_free&&p.slug).map(p=>({name:p.name,copy:p.short_description,price:'Free',image:p.cover_image_url,to:'/resources',cta:'View resources',product:true})));
  if(isLoading||isError||!products.some(p=>!p.is_free)) stages.push({name:'Shop',copy:'Structured systems, kits, and templates built to help authors market their books with clarity and consistency.',to:'/shop',cta:'Browse shop'});
  if(isLoading||isError||!products.some(p=>p.is_free)) stages.push({name:'Resources',copy:'A small library of free tools, templates, and guides for authors.',to:'/resources',cta:'Explore resources'});
 }
 return <Journey key={audience} stages={stages} title={config.title}/>;
}
function Journey({stages,title}){
  const [active,setActive]=useState(0);
  const track=useRef(null);
  const screens=useRef([]);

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

  function keyboard(event){
    if(!window.matchMedia(desktopQuery).matches)return;
    if(event.target!==event.currentTarget && !event.target.matches('.rolke-journey-screen'))return;
    const next={ArrowRight:active+1,ArrowLeft:active-1,Home:0,End:stages.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    goTo(Math.max(0,Math.min(stages.length-1,next)),true);
  }

  return <div className="studio-frame studio-services rolke-service-journey margin-audience-journey">
    <h1 className="studio-services-sr">{title} | MARGIN Studio</h1>
    <div className="rolke-journey-main">
      <div ref={track} className="rolke-journey-track" tabIndex={0} aria-label={`${title} services. Scroll horizontally or use the keyboard to explore.`} onKeyDown={keyboard}>
        {stages.map((stage,i)=><section key={`${stage.to}-${stage.name}`} ref={el=>{screens.current[i]=el;}} id={`studio-stage-${i}`} className={`rolke-journey-screen${active===i?' is-active':''}`} tabIndex={-1} aria-labelledby={`rolke-journey-title-${i}`}>
          <div className="rolke-journey-copy-half"><div className="rolke-journey-copy">
            <h2 id={`rolke-journey-title-${i}`}>{stage.name}</h2><p>{stage.copy}</p>{stage.price&&<p>{stage.price}</p>}
            <Link className="rolke-journey-cta" to={stage.to}>{stage.cta}</Link>
          </div></div>
          <Link className={`rolke-journey-word-half margin-journey-image${stage.product?' is-product':''}`} to={stage.to} aria-label={stage.name}>
            {stage.image?<img src={stage.image} alt={stage.name} loading={i===0?'eager':'lazy'}/>:<span>{stage.name}</span>}
          </Link>
          <div className="rolke-journey-controls"><div className="rolke-journey-stage-nav"><button type="button" disabled={i===0} onClick={()=>goTo(i-1,true)}>PREVIOUS</button><span>{i+1} / {stages.length}</span></div><div className="rolke-journey-next-wrap"><button type="button" onClick={()=>goTo((i+1)%stages.length,true)}>{i===stages.length-1?'BACK TO START':'NEXT'}</button></div></div>
        </section>)}
      </div>
    </div>
  </div>;
}
