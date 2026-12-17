import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import PencilCursor from './PencilCursor';
import Footer from './Footer';

export default function SiteLayout() {
  const { pathname } = useLocation();
  const home = pathname === "/";
  return (
    <div className={home ? "margin-site-home margin-home-exhibition-layout" : "min-h-screen flex flex-col bg-background"}>
      {!home && <PencilCursor />}
      <Navbar />
      <main className={home ? "margin-home-main" : "flex-1"}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}