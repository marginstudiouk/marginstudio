
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase, callFunction } from '@/lib/supabaseClient';
import { useCart } from '@/lib/CartContext';
import { useQuery } from '@tanstack/react-query';
import { Check, Loader2, Mail, Download, ShoppingBag } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import './case-study-portfolio.css';
import './product-portfolio.css';
import { toast } from 'sonner';

const categoryLabels = {
  diy_kits: 'DIY Kit',
  templates: 'Template',
  premade_covers: 'Premade Cover',
  elements: 'Elements',
};

const STORAGE_KEY = 'margin_subscriber';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, isInCart } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [wide,setWide]=useState(false);
  useEffect(()=>{setWide(false);setSelectedVariantId(null);},[slug]);

  // Free resource email-gate state
  const cachedSubscriber = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    } catch {
      return null;
    }
  })();

  const [showForm, setShowForm] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [email, setEmail] = useState(cachedSubscriber?.email || '');
  const [name, setName] = useState(cachedSubscriber?.name || '');
  const [submitting, setSubmitting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [formError, setFormError] = useState('');
  useEffect(() => { setMarketingOptIn(false); setDownloadUrl(null); setShowForm(false); setFormError(''); }, [slug]);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const variants = Array.isArray(product?.variants)
    ? product.variants
    : [];

  const hasVariants = variants.length > 0;

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || null;

  const handleAddToCart = () => {
    if (hasVariants && !selectedVariantId) {
      toast.error('Please choose an option first.');
      return;
    }

    addItem(product, selectedVariant);
    toast.success(`${product.name} added to your cart.`);
  };

  const requestDownload = async (e) => {
    e?.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      const { url } = await callFunction('send-subscriber-email', {
        email,
        name: name || undefined,
        product_id: product.id,
        marketing_opt_in: marketingOptIn,
      });

      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ email, name })
      );

      setDownloadUrl(url);
      setMarketingOptIn(false);
    } catch (err) {
      setFormError(
        'Something went wrong, try again or email hello@marginstudio.co.uk.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const alreadyKnown = false;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-mono text-xs text-muted-foreground tracking-widest">
          Product not found.
        </p>
      </div>
    );
  }

  const displayPrice = selectedVariant
    ? selectedVariant.price
    : hasVariants
      ? Math.min(...variants.map((v) => Number(v.price) || 0))
      : product.price;

  const inCart = isInCart(product.id, selectedVariantId);

  return (
    <div className={`margin-case-view margin-product-view${wide?' is-wide':''}`}>
      <div className="margin-case-project-main">
        <ProductGallery key={product.id} product={product} wide={wide} setWide={setWide}/>
        <section id="product-information" className="margin-case-project-info margin-product-info" aria-hidden={wide} ref={el=>{if(el)el.inert=wide;}}>
          <div className="margin-product-scroll" tabIndex={0} aria-label="Product details">
            <div>

              <h1 className="margin-product-title">
                {product.name}
              </h1>

              {!product.sold_out && !product.is_free && (
                <p className="font-mono text-xl text-primary">
                  {hasVariants && !selectedVariant
                    ? `From £${displayPrice}`
                    : `£${displayPrice}`}
                </p>
              )}
            </div>

            {product.positioning_statement && (
              <div className="margin-product-positioning">
                <p className="text-sm font-sans text-muted-foreground leading-relaxed italic">
                  {product.positioning_statement}
                </p>
              </div>
            )}

            {product.what_this_is && (
              <div>
                <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-3">
                  What this is
                </p>
                <p className="text-sm font-sans text-foreground leading-relaxed whitespace-pre-line">
                  {product.what_this_is}
                </p>
              </div>
            )}

            {product.included_items &&
              product.included_items.length > 0 && (
                <div>
                  <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">
                    What's included
                  </p>

                  <ul className="margin-content-grid" role="list">
                    {product.included_items.map((item, i) => (
                      <li
                        key={i}
                        className="font-sans"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {product.audience && (
              <div>
                <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-3">
                  Who it's for
                </p>
                <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                  {product.audience}
                </p>
              </div>
            )}

            {hasVariants && !product.sold_out && (
              <div>
                <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">
                  Choose an option
                </p>

                <div className="space-y-2">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 border text-left transition-colors ${
                        selectedVariantId === v.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                    >
                      <span className="text-sm font-sans text-foreground">
                        {v.label}
                      </span>
                      <span className="font-mono text-sm text-primary">
                        £{v.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.is_free ? (
              <div className="w-full bg-secondary/50 px-6 py-5">
                {downloadUrl ? (
                  <div className="text-center space-y-2">
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors px-6 py-3"
                    >
                      <Download className="w-3.5 h-3.5 mr-2" />
                      Download now
                    </a>

                    <p className="text-xs font-sans text-muted-foreground/70">
                      Also on its way to {email}
                    </p>
                  </div>
                ) : alreadyKnown ? (
                  <div className="text-center">
                    {formError && (
                      <p className="text-xs font-sans text-destructive mb-2">
                        {formError}
                      </p>
                    )}

                    <button
                      onClick={requestDownload}
                      disabled={submitting}
                      className="inline-flex items-center font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors px-6 py-3 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5 mr-2" />
                      )}
                      Get it free
                    </button>
                  </div>
                ) : !showForm ? (
                  <div className="text-center">
                    <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-3">
                      This is a free resource
                    </p>

                    <button
                      onClick={() => setShowForm(true)}
                      className="inline-flex items-center font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors px-6 py-3"
                    >
                      <Mail className="w-3.5 h-3.5 mr-2" />
                      Get it free
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={requestDownload}
                    className="space-y-2 max-w-sm mx-auto"
                  >
                    {formError && (
                      <p className="text-xs font-sans text-destructive">
                        {formError}
                      </p>
                    )}

                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="w-full bg-background border border-border px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-primary"
                    />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Name (optional)"
                      className="w-full bg-background border border-border px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-primary"
                    />

                    <p className="text-xs font-sans leading-relaxed text-primary text-left">
                      We'll use your email address to provide your free resource. Read our <Link to="/privacy-policy" className="font-semibold">Privacy Policy</Link> for details.
                    </p>
                    <label className="flex items-start gap-2 text-left text-xs font-sans leading-relaxed text-primary">
                      <input type="checkbox" className="mt-0.5 shrink-0 accent-[#302B80]" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} />
                      <span>I'd also like to receive news, resources and offers from MARGIN by email. I can unsubscribe at any time.</span>
                    </label>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors px-5 py-3"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                          Sending
                        </>
                      ) : (
                        'Download for free'
                      )}
                    </button>
                  </form>
                )}
              </div>
            ) : product.sold_out ? (
              <div className="w-full bg-secondary/50 px-6 py-5 text-center">
                <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground">
                  This item has sold
                </p>
              </div>
            ) : inCart ? (
              <button
                onClick={() => navigate('/cart')}
                className="w-full bg-primary/10 border border-primary text-primary hover:bg-primary/20 transition-colors py-4 font-mono text-xs tracking-widest uppercase flex items-center justify-center gap-2"
              >
                <Check className="w-3.5 h-3.5" />
                In your cart — view cart
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={hasVariants && !selectedVariantId}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors py-4 font-mono text-xs tracking-widest uppercase flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to cart
              </button>
            )}
          </div>
          <div className="margin-product-bottom"><button type="button" onClick={()=>setWide(true)} aria-expanded={true} aria-controls="product-information">HIDE DETAILS</button></div>
        </section>
        {wide && <button className="margin-case-restore-strip" type="button" onClick={()=>setWide(false)} aria-expanded={false} aria-controls="product-information">SHOW DETAILS</button>}
      </div>
    </div>
  );
}
function isProjectVideo(url) { return typeof url === 'string' && /\.(mp4|webm)(?:[?#]|$)/i.test(url); }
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
function ProductGallery({product,wide,setWide}) {
  const [lightbox,setLightbox]=useState(null);
  const lastImage=useRef(null);
  const galleryRef=useRef(null);
  const images=useMemo(()=>[...new Set([product.cover_image_url,...(Array.isArray(product.gallery_urls)?product.gallery_urls:[])].filter(Boolean))],[product]);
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
  return <section className="margin-case-gallery-panel" aria-label="Product images">
        <div className="margin-case-gallery-scroll" ref={galleryRef} tabIndex={0} onKeyDown={galleryKey} aria-label="Browse product images horizontally">
          {images.map((url,i)=><div key={`${url}-${i}`} className="margin-case-gallery-slide">
            <button type="button" aria-label={`Open ${isProjectVideo(url)?'video':'image'} ${i+1} full screen`} onClick={e=>{lastImage.current=e.currentTarget;setLightbox(i);}}>{isProjectVideo(url) ? <video src={url} muted loop playsInline preload="metadata" aria-hidden="true"/> : <img src={url} alt={`${product.name}, image ${i+1}`} loading="eager" fetchPriority={i===0?'high':'low'}/>}</button>
          </div>)}
        </div>
    {!images.length && <div className="margin-product-image-empty">{product.name}</div>}
    <div className="margin-case-gallery-bottom"><Link to={product.is_free?'/resources':'/shop'}>BACK</Link>{wide && <button type="button" onClick={()=>setWide(false)}>SHOW DETAILS</button>}</div>
    {lightbox!==null && <Lightbox images={images} index={lightbox} setIndex={setLightbox} onClose={closeLightbox}/>}
  </section>;
}
