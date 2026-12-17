import React,{useState,useRef,useEffect} from 'react';
import {Link} from 'react-router-dom';
import {supabase} from '@/lib/supabaseClient';
import {useQuery} from '@tanstack/react-query';
import './catalogue-split.css';
export default function Journal(){
 const [query,setQuery]=useState('');const scroll=useRef(null);
 const {data:posts=[],isLoading,isError,refetch}=useQuery({queryKey:['journal-posts'],queryFn:async()=>{const {data,error}=await supabase.from('posts').select('*').eq('status','published').order('published_date',{ascending:false});if(error)throw error;return data||[]}});
 const filtered=posts.filter(p=>[p.title,p.excerpt,...(Array.isArray(p.tags)?p.tags:[])].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[query]);
 return <div className="margin-split-catalogue margin-journal-catalogue"><section className="margin-split-catalogue-intro"><div className="margin-split-catalogue-centre"><h1>Journal</h1><p>Notes on book marketing, branding, and the craft of getting good work in front of the right readers.</p><label className="margin-journal-search"><span>Search articles</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label></div></section><section ref={scroll} className="margin-split-catalogue-scroll" aria-label="Journal articles" tabIndex={0}>{isLoading?<p role="status">Loading articles…</p>:isError?<button onClick={()=>refetch()}>Try again</button>:!filtered.length?<p>No matching articles.</p>:<div className="margin-split-catalogue-grid">{filtered.map(post=><article key={post.id} className="margin-split-catalogue-item"><Link className="margin-split-catalogue-link" to={`/journal/${post.slug}`}>{post.cover_image_url&&<img src={post.cover_image_url} alt="" loading="lazy"/>}<h2>{post.title}</h2></Link></article>)}</div>}</section></div>;
}
