import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import {services} from '@/lib/servicesData';
export default function SiteSearch({onClose}){
 const dialog=useRef(null);const [q,setQ]=useState('');
 useEffect(()=>{dialog.current?.showModal()},[]);
 const products=useQuery({queryKey:['margin-public-search-products'],queryFn:async()=>{const {data,error}=await supabase.from('products').select('id,slug,name,short_description,is_free');if(error)throw error;return data||[]}});
 const posts=useQuery({queryKey:['margin-public-search-posts'],queryFn:async()=>{const {data,error}=await supabase.from('posts').select('id,slug,title,excerpt,tags').eq('status','published');if(error)throw error;return data||[]}});
 const pages=[['Authors','/authors'],['Publishers','/publishers'],['Bookish brands','/bookish-brands'],['Shop','/shop'],['Resources','/resources'],['Journal','/journal'],['About','/about'],['Contact','/contact']].map(([name,to])=>({name,to}));
 const rows=[...pages,...services.map(s=>({name:s.name,description:s.shortDescription,to:`/services/${s.slug}`})),...(products.data||[]).map(p=>({name:p.name,description:p.short_description,to:`/product/${p.slug}`})),...(posts.data||[]).map(p=>({name:p.title,description:[p.excerpt,...(Array.isArray(p.tags)?p.tags:[])].join(' '),to:`/journal/${p.slug}`}))];
 const needle=q.trim().toLowerCase();const matches=needle?rows.filter(r=>`${r.name} ${r.description||''}`.toLowerCase().includes(needle)).slice(0,40):[];
 return <dialog ref={dialog} className="margin-search-dialog" onCancel={e=>{e.preventDefault();onClose()}} aria-label="Search MARGIN"><button className="margin-search-close" onClick={onClose}>Close</button><label htmlFor="margin-site-search">Search</label><input id="margin-site-search" type="search" value={q} onChange={e=>setQ(e.target.value)} autoFocus/><div className="margin-search-results" aria-live="polite">{needle&&(products.isLoading||posts.isLoading)&&<p>Loading results…</p>}{needle&&(products.isError||posts.isError)&&<p>Some results could not be loaded.</p>}{matches.map(r=><Link key={r.to} to={r.to} onClick={onClose}>{r.name}</Link>)}{needle&&!matches.length&&!products.isLoading&&!posts.isLoading&&<p>No matching results.</p>}</div></dialog>;
}
