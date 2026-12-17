import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { services } from '@/lib/servicesData';
import { packages } from '@/lib/packagesData';
import './authors.css';

const groups = [
  { title: 'Preparing to publish', slugs: ['editing-proofreading', 'book-covers', 'typesetting-layout', 'publishing-platform-support'] },
  { title: 'Launching a book', slugs: ['campaigns', 'social-media', 'email-marketing'] },
  { title: 'Building your author profile', slugs: ['branding', 'websites'] },
];
const bySlug = new Map(services.map(service => [service.slug, service]));

export default function Authors() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Services for authors | Book design, marketing & publishing | MARGIN Studio';
    return () => { document.title = previous; };
  }, []);
  return (
    <div className="margin-authors">
      <section className="margin-authors-hero">
        <div>
          <h1>For authors.</h1>
          <p className="margin-authors-lead">Creative, marketing and publishing support for independent and traditionally published authors.</p>
          <p>Whether you're preparing a manuscript for publication, launching a new book or building your readership, our services are designed around the work rather than a fixed formula.</p>
          <div className="margin-authors-links"><a href="#author-services">Explore services</a><a href="#author-packages">View packages</a><Link to="/contact">Get in touch</Link></div>
        </div>
        <img src={bySlug.get('book-covers')?.image} alt="Book cover design by MARGIN Studio" />
      </section>
      <section id="author-services" className="margin-authors-section">
        <h2>Author services</h2>
        {groups.map(group => <section key={group.title} className="margin-authors-group">
          <h3>{group.title}</h3>
          <div>{group.slugs.map(slug => {
            const service = bySlug.get(slug);
            return service && <Link key={slug} to={`/services/${slug}`} className="margin-authors-service"><h4>{service.name}</h4><p>{service.shortDescription}</p></Link>;
          })}</div>
        </section>)}
      </section>
      <section id="author-packages" className="margin-authors-section">
        <h2>Author packages</h2>
        <p>Practical, cost-effective support designed to work for self-published and traditionally published authors alike.</p>
        <div className="margin-authors-packages">{packages.map(pkg => <Link key={pkg.slug} to={`/packages/${pkg.slug}`}>
          <h3>{pkg.name}</h3><p className="margin-authors-price">{pkg.price} <span>{pkg.cadence}</span></p><p>{pkg.description}</p>
        </Link>)}</div>
      </section>
      <section className="margin-authors-section margin-authors-shop">
        <div><h2>Premade book covers</h2><p>Ready-to-buy cover designs for authors who want a professional cover without a full custom commission. Each design is sold once.</p><Link to="/shop?category=premade_covers">Browse premade covers</Link></div>
        <div><h2>Resources for authors</h2><p>Explore our existing shop and free resources to support your publishing and book marketing.</p><div className="margin-authors-links"><Link to="/shop">Shop</Link><Link to="/resources">Resources</Link></div></div>
      </section>
      <section className="margin-authors-section"><h2>Ready to work together?</h2><p>Tell us about your project, where you are in the process, and what you need help with.</p><Link to="/contact">Get in touch</Link></section>
    </div>
  );
}
