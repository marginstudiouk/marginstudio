import React from 'react';
import {Link} from 'react-router-dom';
import './studio-frame.css';
import './footer-two-rows.css';
export default function Footer() {
  return (
    <footer className="margin-studio-footer margin-footer-two-rows">
      <div className="margin-studio-footer-links">
        <a href="mailto:hello@marginstudio.co.uk">hello@marginstudio.co.uk</a>
        <div className="margin-studio-footer-group margin-footer-socials">
          <a href="https://www.instagram.com/margin__studio/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <span aria-hidden="true"> / </span>
          <a href="https://www.threads.com/@margin__studio" target="_blank" rel="noopener noreferrer">Threads</a>
        </div>
      </div>
      <div className="margin-studio-legal">
        <span>© {new Date().getFullYear()} MARGIN Studio</span>
        <div className="margin-studio-footer-group margin-footer-policies">
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/terms-of-service">Terms of service</Link>
        </div>
        <a href="https://www.rolke.studio" target="_blank" rel="noopener noreferrer">Made by Rolke</a>
      </div>
    </footer>
  );
}
