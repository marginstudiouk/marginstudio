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
      <div className="margin-studio-footer-links">
        <a href="mailto:hello@marginstudio.co.uk">hello@marginstudio.co.uk</a>
        <div className="margin-studio-footer-group"><Link to="/resources">Resources</Link><Link to="/packages">Packages</Link><Link to="/faq">FAQ</Link></div>
        <div className="margin-studio-footer-group"><a href="https://www.instagram.com/margin__studio/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.threads.com/@margin__studio" target="_blank" rel="noopener noreferrer">Threads</a></div>
      </div>
      <div className="margin-studio-legal">
        <span>© {new Date().getFullYear()} MARGIN Studio</span>
        <a href="https://www.rolke.studio" target="_blank" rel="noopener noreferrer">Part of Rolke Studio</a>
        <div className="margin-studio-footer-group"><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-service">Terms</Link></div>
      </div>
    </footer>
  );
}
