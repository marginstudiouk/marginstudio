import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import {usePackages,audienceLabels} from '@/lib/usePackages';
import {services} from '@/lib/servicesData';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
const blank=()=>({slug:'',name:'',price:'',cadence:'one-off',description:'',includes:[],exclusions:'',timescale:'',note:'',who_for:'',image_url:'',service_slug:'branding',audiences:['authors'],availability:'available',published:false,display_order:0});
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/** @type {Array<[string, string, boolean?]>} */
const fields=[['name','Package name'],['slug','URL slug'],['price','Price (e.g. £300 or From £300)'],['cadence','Payment frequency'],['description','Description',true],['includes','Deliverables (one per line)',true],['exclusions','Exclusions',true],['timescale','Timescale'],['who_for','Who it is for',true],['note','Additional information',true],['image_url','Image URL']];
export default function PackagesAdmin(){
 const {data:rows=[],isLoading,isError,error:loadError,refetch}=usePackages(true);
 const qc=useQueryClient();const [form,setForm]=useState(blank);const [editing,setEditing]=useState(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 const set=(key,value)=>setForm(f=>({...f,[key]:value}));
 function reset(){setEditing(null);setForm(blank());setError('');setNotice('');}
 function edit(p){setEditing(p.id);const {id,created_at,...rest}=p;setForm({...blank(),...rest,image_url:rest.image_url||''});setError('');setNotice('');}
 async function upload(file){if(!file)return;setBusy(true);setError('');try{if(!['image/jpeg','image/png','image/webp','image/gif','image/avif'].includes(file.type)||file.size>10*1024*1024)throw new Error('Choose a JPG, PNG, WebP, GIF or AVIF image under 10 MB.');const path=`package-images/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`;const {error}=await supabase.storage.from('images').upload(path,file,{contentType:file.type});if(error)throw error;set('image_url',supabase.storage.from('images').getPublicUrl(path).data.publicUrl);}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function save(e){e.preventDefault();setError('');setNotice('');if(!form.audiences.length){setError('Select at least one audience.');return;}setBusy(true);try{const payload={...form,slug:form.slug.trim(),name:form.name.trim(),image_url:form.image_url||null,includes:form.includes.map(s=>s.trim()).filter(Boolean),display_order:Number(form.display_order)};const {error}=await (editing?supabase.from('packages').update(payload).eq('id',editing):supabase.from('packages').insert(payload));if(error)throw error;await qc.invalidateQueries({queryKey:['studio-packages']});reset();setNotice('Package saved.');}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <div className="grid gap-12 lg:grid-cols-3"><form className="lg:col-span-2 space-y-5" onSubmit={save}><h2 className="font-display text-3xl">{editing?'Edit package':'New package'}</h2>
 {fields.map(([key,label,multi])=><label key={key} className="block space-y-2"><span>{label}</span>{multi?<Textarea rows={key==='includes'?6:3} required={key==='description'} value={key==='includes'?form.includes.join('\n'):form[key]} onChange={e=>set(key,key==='includes'?e.target.value.split('\n'):e.target.value)}/>:<Input required={['name','slug','price'].includes(key)} pattern={key==='slug'?'[a-z0-9]+(-[a-z0-9]+)*':undefined} readOnly={key==='slug'&&!!editing} value={form[key]} onChange={e=>{const v=e.target.value;if(key==='name'&&!editing)setForm(f=>({...f,name:v,slug:slugify(v)}));else set(key,v);}}/>}</label>)}
 <label className="block space-y-2"><span>Upload package image</span><Input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={e=>upload(e.target.files?.[0])}/></label>
 {form.image_url&&<img src={form.image_url} alt="Package preview" className="max-h-48 max-w-full object-contain"/>}
 <label className="block space-y-2"><span>Associated service</span><select className="block w-full border bg-background p-2" value={form.service_slug} onChange={e=>set('service_slug',e.target.value)}>{services.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>
 <fieldset className="space-y-2"><legend>Audiences</legend>{Object.entries(audienceLabels).map(([key,label])=><label className="flex items-center gap-2" key={key}><input type="checkbox" checked={form.audiences.includes(key)} onChange={e=>set('audiences',e.target.checked?[...form.audiences,key]:form.audiences.filter(x=>x!==key))}/>{label}</label>)}</fieldset>
 <label className="block space-y-2"><span>Availability</span><select className="block w-full border bg-background p-2" value={form.availability} onChange={e=>set('availability',e.target.value)}><option value="available">Available</option><option value="limited">Limited availability</option><option value="unavailable">Unavailable</option></select></label>
 <label className="block space-y-2"><span>Display order</span><Input type="number" step="1" required value={form.display_order} onChange={e=>set('display_order',e.target.value)}/></label>
 <label className="flex items-center gap-2"><input type="checkbox" checked={form.published} onChange={e=>set('published',e.target.checked)}/>Published</label>
 {error&&<p role="alert" className="text-destructive">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <div className="flex gap-3"><Button disabled={busy||isError||isLoading} type="submit">{busy?'Working…':'Save package'}</Button>{editing&&<Button variant="outline" type="button" disabled={busy} onClick={reset}>Cancel</Button>}</div></form>
 <section className="space-y-4"><h2 className="font-display text-3xl">Existing packages</h2>{isLoading&&<p>Loading…</p>}{isError&&<p role="alert">{loadError?.message} <button type="button" onClick={()=>refetch()}>Retry</button></p>}{rows.map(p=><button disabled={busy} key={p.id} type="button" onClick={()=>edit(p)} className="block w-full border-b py-4 text-left"><strong>{p.name}</strong><span className="block">{p.price} {p.cadence}</span><span className="block text-sm">{p.published?'Published':'Draft'} · {p.availability}</span></button>)}</section></div>;
}
