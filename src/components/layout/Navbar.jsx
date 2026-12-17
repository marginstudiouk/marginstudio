import React,{useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ShoppingBag,UserRound,Search} from 'lucide-react';
import {useAuth} from '@/lib/AuthContext';
import {useCart} from '@/lib/CartContext';
import SiteSearch from './SiteSearch';
import './studio-frame.css';
const audiences=[['Authors','/authors'],['Publishers','/publishers'],['Bookish brands','/bookish-brands']];
const links=[['Shop','/shop'],['Resources','/resources'],['Journal','/journal'],['About','/about'],['Contact','/contact']];
export default function Navbar(){
 const [open,setOpen]=useState(false),[work,setWork]=useState(false),[search,setSearch]=useState(false);
 const header=useRef(null),toggle=useRef(null),workButton=useRef(null),searchButton=useRef(null);
 const location=useLocation(),navigate=useNavigate();const home=location.pathname==='/';
 const {isAuthenticated,isAdmin,signOut}=useAuth();const {itemCount}=useCart();
 const accountPath=isAuthenticated?(isAdmin?'/admin':'/account'):'/login';const accountLabel=isAuthenticated?(isAdmin?'Admin':'Account'):'Sign in';
 useEffect(()=>{setOpen(false);setWork(false);setSearch(false)},[location.pathname]);
 useEffect(()=>{const outside=e=>{if(!header.current?.contains(e.target)){setOpen(false);setWork(false)}};const escape=e=>{if(e.key==='Escape'&&!search){if(work){setWork(false);workButton.current?.focus()}else if(open){setOpen(false);toggle.current?.focus()}}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}},[open,work,search]);
 const close=()=>{setOpen(false);setWork(false)};
 const signout=async()=>{await signOut();close();navigate('/')};
 const link=([label,to])=><Link key={to} to={to} aria-current={location.pathname===to?'page':undefined} onClick={close}>{label}</Link>;
 return <header ref={header} className={`margin-studio-header margin-v2-header${home?' is-home':' is-compact'}`}>
   <Link to="/" className="margin-studio-logo" aria-label="MARGIN Studio, home"><span className="margin-studio-wordmark" aria-hidden="true"/></Link>
   <nav id="margin-studio-navigation" className={`margin-studio-navigation${open?' is-open':''}`} aria-label="Main navigation">
     <div className="margin-work-menu"><button ref={workButton} type="button" aria-expanded={work} aria-controls="margin-work-links" onClick={()=>setWork(v=>!v)}>Work with us</button><div id="margin-work-links" hidden={!work} className="margin-work-links">{audiences.map(link)}</div></div>
     {links.map(link)}
     <div className="margin-menu-utilities"><button type="button" onClick={()=>{setSearch(true)}}>Search</button><Link to={accountPath} onClick={close}>{accountLabel}</Link><Link to="/cart" onClick={close}>Cart{itemCount>0?` (${itemCount})`:''}</Link><Link to="/faq" onClick={close}>FAQ</Link>{isAuthenticated&&<button type="button" onClick={signout}>Sign out</button>}</div>
   </nav>
   <div className="margin-studio-controls"><button ref={searchButton} className="margin-header-search" type="button" aria-label="Search" onClick={()=>setSearch(true)}><Search size={18}/></button><Link to={accountPath} aria-label={accountLabel}><UserRound size={18} strokeWidth={1.5}/></Link><Link to="/cart" className="margin-studio-cart" aria-label={`Cart, ${itemCount} items`}><ShoppingBag size={18} strokeWidth={1.5}/>{itemCount>0&&<span>{itemCount}</span>}</Link><button ref={toggle} type="button" className="margin-studio-menu-toggle" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="margin-studio-navigation" onClick={()=>setOpen(v=>!v)}><span/><span/><span/></button></div>
   {search&&<SiteSearch onClose={()=>{setSearch(false);searchButton.current?.focus()}}/>}
 </header>;
}
