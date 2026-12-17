import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
const origin='https://www.marginstudio.co.uk';
const pages={
 '/':['Book marketing, branding and publishing services','Book marketing, branding and design for authors, publishers and literary brands.'],
 '/authors':['Services for authors | Book design and marketing','Creative, marketing and publishing support for independent and traditionally published authors. Editing, book covers, typesetting, publishing support and campaigns.'],
 '/publishers':['Services for publishers | Publishing design and marketing','Creative, marketing and publishing support for independent presses, imprints and publishing houses. Editorial, book production, cover design and campaigns.'],
 '/bookish-brands':['Services for bookish brands','Branding, websites and marketing for businesses in the book industry.'],
 '/shop':['Shop | Book marketing kits and templates','Browse book marketing kits, templates, premade covers and design elements for authors.'],
 '/resources':['Free resources for authors','A library of free tools, templates and guides for authors.'],
 '/journal':['Journal | Book marketing and publishing','Articles and insights on books, publishing, branding and marketing.'],
 '/about':['About MARGIN Studio','Specialist book marketing and design experience for authors, publishers and literary brands.'],
 '/contact':['Contact','Contact MARGIN Studio about your book, publishing or marketing project.'],
 '/faq':['Frequently asked questions','Frequently asked questions about working with MARGIN Studio.'],
 '/privacy-policy':['Privacy policy','How MARGIN Studio handles personal information.'],
 '/terms-of-service':['Terms of service','MARGIN Studio terms of service.']
};
const models={journal:{table:'posts',fields:'title,excerpt,cover_image_url,author,published_date',name:'title',desc:'excerpt'},product:{table:'products',fields:'name,short_description,cover_image_url,is_free,price,sold_out,variants',name:'name',desc:'short_description'},'case-studies':{table:'portfolio',fields:'name,excerpt,cover_image_url',name:'name',desc:'excerpt'}};
function meta(key,value,property=false){const attr=property?'property':'name';let el=document.head.querySelector(`meta[${attr}="${key}"]`);if(!value){el?.remove();return;}if(!el){el=document.createElement('meta');el.setAttribute(attr,key);document.head.append(el);}el.content=value;}
function absolute(s){try{const u=new URL(s,origin);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
export default function SiteSeo(){
 const {pathname}=useLocation();const path=pathname.replace(/\/+$/,'')||'/';const [,section,rawSlug]=path.split('/');const model=rawSlug&&path.split('/').length===3?models[section]:null;
 let slug=rawSlug;try{slug=decodeURIComponent(rawSlug||'');}catch{/* invalid slug */}
 const detail=useQuery({queryKey:['site-seo',section,slug],enabled:!!model,queryFn:async()=>{let q=supabase.from(model.table).select(model.fields).eq('slug',slug);if(section==='journal')q=q.eq('status','published');const {data,error}=await q.maybeSingle();if(error)throw error;return data;}});
 useEffect(()=>{
 const row=model?detail.data:null;const page=pages[path];const title=(row?.[model?.name]||page?.[0]||(model?'MARGIN Studio':'Page unavailable'));
 const full=title==='MARGIN Studio'?title:`${title} | MARGIN Studio`;
 const description=String(row?.[model?.desc]||page?.[1]||'Book marketing, branding and design for authors and publishers.').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 const url=origin+path;const image=row?.cover_image_url?absolute(row.cover_image_url):null;
 document.title=full;meta('description',description);meta('robots',page||row?'index, follow':model&&!detail.isSuccess&&!detail.isError?'':'noindex, follow');
 let canonical=document.head.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=url;
 for(const [key,value] of Object.entries({'og:title':full,'og:description':description,'og:url':url,'og:site_name':'MARGIN Studio','og:locale':'en_GB','og:type':section==='journal'&&row?'article':'website','og:image':image}))meta(key,value,true);
 for(const [key,value] of Object.entries({'twitter:card':image?'summary_large_image':'summary','twitter:title':full,'twitter:description':description,'twitter:image':image}))meta(key,value);
 const organisation={'@type':'Organization','@id':origin+'/#organisation',name:'MARGIN Studio',url:origin};let structured=null;
 if(path==='/')structured={'@context':'https://schema.org',...organisation};
 if(row&&section==='journal')structured={'@context':'https://schema.org','@type':'Article',headline:title,description,url,mainEntityOfPage:url,publisher:organisation,...(image?{image}:{}),...(row.author?{author:{'@type':'Person',name:row.author}}:{}),...(row.published_date?{datePublished:row.published_date}:{})};
 if(row&&section==='product'&&image){const prices=(Array.isArray(row.variants)?row.variants:[]).map(v=>Number(v.price)).filter(Number.isFinite);const price=row.is_free?0:Number(row.price);if(Number.isFinite(price))structured={'@context':'https://schema.org','@type':'Product',name:title,description,image,url,brand:{'@type':'Brand',name:'MARGIN Studio'},offers:!row.is_free&&prices.length?{'@type':'AggregateOffer',priceCurrency:'GBP',lowPrice:Math.min(...prices),highPrice:Math.max(...prices),offerCount:prices.length,availability:'https://schema.org/'+(row.sold_out?'OutOfStock':'InStock'),url}:{'@type':'Offer',priceCurrency:'GBP',price,availability:'https://schema.org/'+(row.sold_out?'OutOfStock':'InStock'),url}};}
 document.getElementById('margin-structured-data')?.remove();if(structured){const script=document.createElement('script');script.id='margin-structured-data';script.type='application/ld+json';script.textContent=JSON.stringify(structured);document.head.append(script);}
 },[path,section,model,detail.data,detail.isSuccess,detail.isError]);return null;
}
