import './editorial-index.css';

import React,{useState,useEffect,useRef,useMemo} from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import { useQuery } from '@tanstack/react-query';

const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return d;
  }
};

export default function JournalDetail() {
  const { slug } = useParams();

  const { data: post, isLoading } = useQuery({
    queryKey: ['journal-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .limit(1);

      if (error) throw error;
      return data?.[0];
    },
  });

  const { data: allPosts = [] } = useQuery({
    queryKey: ['journal-related-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('status', 'published')
        .order('published_date', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  if (isLoading) {
    return (
      <div className="px-6 lg:px-10 py-32 text-center">
        <div className="w-6 h-6 border-2 border-border border-t-foreground rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <p className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
          Post not found.
        </p>
        <Link
          to="/journal"
          className="font-mono text-xs tracking-widest uppercase text-primary "
        >
          Back to journal
        </Link>
      </div>
    );
  }

  const otherPosts = allPosts.filter(
    (item) => item.id !== post.id
  );

  const relatedByTag = otherPosts.filter((item) =>
    (item.tags || []).some((tag) =>
      (post.tags || []).includes(tag)
    )
  );

  const relatedPosts = [
    ...relatedByTag,
    ...otherPosts.filter(
      (item) =>
        !relatedByTag.some(
          (related) => related.id === item.id
        )
    ),
  ].slice(0, 2);

  return <JournalReader key={post.id||slug} post={post} relatedPosts={relatedPosts}/>;
}

// Split at authored headings, without rewriting the article or moving its links.
function articleSections(html,cover){
 const doc=new DOMParser().parseFromString(html||'','text/html');
 const groups=[];let current=[];let image=cover;
 const flush=()=>{if(!current.length)return;const holder=doc.createElement('div');current.forEach(n=>holder.appendChild(n.cloneNode(true)));const first=holder.querySelector('img[src]');if(first)image=first.getAttribute('src');groups.push({html:holder.innerHTML,image});current=[]};
 // Normal editor output has headings as sibling blocks; unwrap only a single neutral wrapper.
 let root=doc.body;while(root.children.length===1&&root.children[0].matches('div,article,section')&&!root.children[0].attributes.length&&Array.from(root.childNodes).every(n=>n.nodeType===1||!n.textContent.trim()))root=root.children[0];
 Array.from(root.childNodes).forEach(node=>{if(node.nodeType===1&&/^H[1-6]$/.test(node.tagName)&&current.some(n=>n.textContent.trim()||n.nodeType===1)){flush()}current.push(node)});flush();return groups;
}
function JournalReader({post,relatedPosts}){
 const sections=useMemo(()=>articleSections(post.content,post.cover_image_url),[post.content,post.cover_image_url]);
 const pages=useMemo(()=>[{intro:true,image:post.cover_image_url},...sections,{end:true,image:sections.at(-1)?.image||post.cover_image_url}],[post.cover_image_url,sections]);
 const [active,setActive]=useState(0);const panels=useRef([]);const scroll=useRef(null);const moved=useRef(false);
 const move=i=>{if(i<0||i>=pages.length)return;moved.current=true;setActive(i)};
 useEffect(()=>{if(panels.current[active]){panels.current[active].scrollTop=0;if(moved.current)panels.current[active].focus({preventScroll:true})}},[active]);
 const image=pages[active]?.image;
 return <div className="margin-journal-reader"><section className="margin-reader-image" aria-label="Article imagery">{image&&<img key={image} src={image} alt=""/>}<Link className="margin-reader-back" to="/journal">Back to journal</Link></section><article className="margin-reader-copy"><div className="margin-reader-track" ref={scroll} style={{transform:`translateX(-${active*100}%)`}}>{pages.map((page,i)=><section key={i} ref={el=>panels.current[i]=el} className="margin-reader-page" tabIndex={i===active?0:-1} aria-hidden={i!==active} inert={i!==active?'':undefined}>
 {page.intro?<div className="margin-reader-introduction"><h1>{post.title}</h1>{post.excerpt&&<p>{post.excerpt}</p>}<p className="margin-reader-meta">{fmtDate(post.published_date)}{post.author?` / ${post.author}`:''}</p></div>:page.end?<div className="margin-reader-ending">{post.gallery_urls?.length>0&&<div className="margin-reader-extra-images">{post.gallery_urls.map((url,j)=><img key={j} src={url} alt={post.title}/>)}</div>}{post.tags?.length>0&&<p>{post.tags.join(' · ')}</p>}{relatedPosts.length>0&&<section><h2>You might also like</h2>{relatedPosts.map(p=><Link key={p.id} to={`/journal/${p.slug}`} className="margin-reader-related">{p.cover_image_url&&<img src={p.cover_image_url} alt=""/>}<span>{p.title}</span></Link>)}</section>}</div>:<div className="margin-reader-prose" dangerouslySetInnerHTML={{__html:page.html}}/>}
 </section>)}</div><div className="margin-reader-controls"><button type="button" disabled={active===0} onClick={()=>move(active-1)}>Previous</button>{active<pages.length-1?<button type="button" onClick={()=>move(active+1)}>{active===0?'Read article':'Next'}</button>:<Link to="/journal">Back to journal</Link>}</div></article></div>;
}
