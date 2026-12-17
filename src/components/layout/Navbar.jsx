import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/CartContext';
import './studio-frame.css';

// Existing destinations until the Work and audience pages are implemented.
const links = [ ['Authors', '/authors'], ['Publishers', '/publishers'], ['Bookish brands', '/bookish-brands'], ['Services', '/services'], ['Shop', '/shop'], ['Resources', '/resources'], ['Journal', '/journal'], ['About', '/about'], ['Contact', '/contact'] ];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, signOut } = useAuth();
  const { itemCount } = useCart();
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = e => { if (!header.current?.contains(e.target)) setOpen(false); };
    const escape = e => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  const accountPath = isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login';
  const accountLabel = isAuthenticated ? (isAdmin ? 'Admin' : 'Account') : 'Sign in';
  return (
    <header ref={header} className={`margin-studio-header${location.pathname==='/'?'':' is-compact'}`}>
      <Link to="/" className="margin-studio-logo" aria-label="MARGIN Studio, home"><span className="margin-studio-wordmark" aria-hidden="true" /></Link>
      <nav id="margin-studio-navigation" className={`margin-studio-navigation${open ? ' is-open' : ''}`} aria-label="Main navigation">
        {links.map(([label, to]) => <Link key={to} to={to} aria-current={location.pathname === to ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
        {location.pathname!=='/'&&<><Link to={accountPath} onClick={()=>setOpen(false)}>{accountLabel}</Link><Link to="/cart" onClick={()=>setOpen(false)}>Cart{itemCount>0?` (${itemCount})`:''}</Link><Link to="/packages" onClick={()=>setOpen(false)}>Packages</Link><Link to="/faq" onClick={()=>setOpen(false)}>FAQ</Link><Link to="/privacy-policy" onClick={()=>setOpen(false)}>Privacy</Link><Link to="/terms-of-service" onClick={()=>setOpen(false)}>Terms</Link><a href="https://www.instagram.com/margin__studio/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.threads.com/@margin__studio" target="_blank" rel="noopener noreferrer">Threads</a></>}
        {isAuthenticated && <button type="button" onClick={async () => { await signOut(); setOpen(false); navigate('/'); }}>Sign out</button>}
      </nav>
      <div className="margin-studio-controls">
        <Link to={accountPath} aria-label={accountLabel} title={accountLabel}><UserRound size={18} strokeWidth={1.5} /></Link>
        <Link to="/cart" className="margin-studio-cart" aria-label={`Cart, ${itemCount} items`}><ShoppingBag size={18} strokeWidth={1.5}/>{itemCount > 0 && <span>{itemCount}</span>}</Link>
        <button ref={toggle} type="button" className="margin-studio-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="margin-studio-navigation" onClick={() => setOpen(v => !v)}><span/><span/><span/></button>
      </div>
    </header>
  );
}
