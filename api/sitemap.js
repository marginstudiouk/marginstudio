import {createClient} from '@supabase/supabase-js';
const origin='https://www.marginstudio.co.uk';
const paths=['/','/authors','/publishers','/bookish-brands','/shop','/resources','/journal','/about','/contact','/faq','/privacy-policy','/terms-of-service'];
const escapeXml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export default async function handler(req,res){
 try{
 const url=process.env.VITE_SUPABASE_URL;const key=process.env.VITE_SUPABASE_ANON_KEY;if(!url||!key)throw new Error('Missing public Supabase environment variables');
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 async function list(table,prefix){const result=[];for(let start=0;;start+=500){let query=db.from(table).select('slug').order('slug').range(start,start+499);if(table==='posts')query=query.eq('status','published');const {data,error}=await query;if(error)throw error;result.push(...data.filter(r=>r.slug).map(r=>prefix+encodeURIComponent(r.slug)));if(data.length<500)return result;}}
 const dynamic=await Promise.all([list('posts','/journal/'),list('products','/product/'),list('portfolio','/case-studies/')]);
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set([...paths,...dynamic.flat()])].map(p=>`\n  <url><loc>${escapeXml(origin+p)}</loc></url>`).join('')+'\n</urlset>\n';
 res.setHeader('Content-Type','application/xml; charset=utf-8');res.setHeader('Cache-Control','public, s-maxage=300, stale-while-revalidate=600');return res.status(200).send(xml);
 }catch(error){console.error('Sitemap generation failed:',error.message);res.setHeader('Cache-Control','no-store');return res.status(503).send('Sitemap temporarily unavailable');}
}
