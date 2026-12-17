import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import FooterNewsletter from './FooterNewsletter';
import './studio-frame.css';

export default function Footer() {
  const { pathname } = useLocation();
  const newsletterPage = ['/journal', '/resources'].some(p => pathname === p || pathname.startsWith(p + '/'));
  return (
    <footer className="margin-studio-footer">
      {newsletterPage && <div className="margin-studio-newsletter"><FooterNewsletter /></div>}
      <div className="margin-studio-legal">
        <span>© {new Date().getFullYear()} MARGIN Studio</span>
        <a href="https://www.rolke.studio" target="_blank" rel="noopener noreferrer">Part of Rolke Studio</a>
        
      </div>
    </footer>
  );
}
