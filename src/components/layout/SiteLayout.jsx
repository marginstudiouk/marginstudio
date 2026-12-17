import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import PencilCursor from './PencilCursor';
import Footer from './Footer';

export default function SiteLayout() {
  const { pathname } = useLocation();
  const home = pathname === "/";
  const audience = ["/authors", "/publishers", "/bookish-brands"].includes(pathname);
  return (
    <div className={home ? "margin-site-home margin-home-exhibition-layout" : audience ? "margin-audience-frame min-h-screen flex flex-col bg-background" : "min-h-screen flex flex-col bg-background"}>
      <PencilCursor />
      <Navbar />
      <main className={home ? "margin-home-main" : "flex-1"}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}