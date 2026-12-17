import { useEffect, useRef, useState } from "react";
import IntroWordmark from "./IntroWordmark";

const INTRO_KEY = "margin-home-intro-v1";
export function shouldPlayIntro() {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return sessionStorage.getItem(INTRO_KEY) !== "1"; } catch { return true; }
}
export function rememberIntro() {
  try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* browsing storage can be disabled */ }
}

function preload(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export default function HomeIntro({ ready, heroImages, target, targetUrl, onFinish, onContract }) {
  const [frame, setFrame] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [contracting, setContracting] = useState(false);
  const logoStarted = useRef(performance.now());
  const photo = useRef(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const contractRef = useRef(onContract);
  contractRef.current = onContract;

  // A failed request or slow connection must never trap a visitor in the intro.
  useEffect(() => {
    const timer = window.setTimeout(() => finishRef.current(), 15000);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => finishRef.current(), 4000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const timers = new Set();
    const delay = ms => new Promise(resolve => {
      const timer = window.setTimeout(() => { timers.delete(timer); resolve(); }, ms);
      timers.add(timer);
    });
    async function run() {
      const urls = [...new Set(heroImages.filter(url => typeof url === "string" && url && url !== targetUrl))].slice(0, 4);
      if (targetUrl) urls.push(targetUrl);
      const loaded = new Set();
      const loadAll = Promise.all(urls.map(async url => { if (await preload(url)) loaded.add(url); }));
      await Promise.all([delay(Math.max(0, 1250 - (performance.now() - logoStarted.current))), Promise.race([loadAll, delay(2000)])]);
      if (cancelled) return;
      const sequence = urls.filter(url => loaded.has(url));
      if (!sequence.length) { finishRef.current(); return; }
      for (let i = 0; i < sequence.length; i++) {
        if (cancelled) return;
        setPrevious(i ? sequence[i - 1] : null);
        setFrame(sequence[i]);
        await delay(1500);
      }
      if (cancelled) return;
      const rect = target.current?.getBoundingClientRect();
      if (sequence.at(-1) === targetUrl && rect && rect.width > 0 && rect.top >= -1 && rect.bottom <= window.innerHeight + 1 && rect.left >= -1 && rect.right <= window.innerWidth + 1 && typeof photo.current?.animate === "function") {
        setPrevious(null);
        setContracting(true);
        contractRef.current(true);
      } else finishRef.current();
    }
    run();
    return () => { cancelled = true; timers.forEach(window.clearTimeout); };
    // Only start once, using the settled data snapshot for this opening.
  }, [ready]);

  useEffect(() => {
    if (!contracting) return;
    const rect = target.current?.getBoundingClientRect();
    const img = photo.current;
    if (!rect || !img) { finishRef.current(); return; }
    const animation = img.animate([
      { left: "0px", top: "0px", width: `${window.innerWidth}px`, height: `${window.innerHeight}px` },
      { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` }
    ], { duration: 1050, easing: "cubic-bezier(.22,.8,.22,1)", fill: "forwards" });
    animation.onfinish = () => finishRef.current();
    const onResize = () => finishRef.current();
    window.addEventListener("resize", onResize);
    return () => { animation.onfinish = null; animation.cancel(); window.removeEventListener("resize", onResize); };
  }, [contracting, target]);

  useEffect(() => {
    const handleKey = event => { if (event.key === "Escape") finishRef.current(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>{if(media.matches)finishRef.current();};
    media.addEventListener('change',change);
    return ()=>media.removeEventListener('change',change);
  }, []);
  return (
    <div className={`margin-intro${contracting ? " is-contracting" : ""}`} role="dialog" aria-modal="true" aria-label="MARGIN introduction">
      {!contracting && <div className="margin-intro-logo"><IntroWordmark /></div>}
      {[!contracting && previous, frame].filter(Boolean).map(url => (
        <img key={url} ref={url === frame ? photo : null} className={`margin-intro-photo${url === frame && !contracting ? (url === targetUrl ? " is-rolling is-final" : " is-rolling") : ""}`} src={url} alt="" />
      ))}
      <button type="button" className="margin-intro-skip" autoFocus onClick={onFinish}>Skip introduction</button>
    </div>
  );
}
