import React from 'react';
import { Link } from 'react-router-dom';
import './about-contact.css';

const principles = [
  { num: '01', title: 'Editorial first', description: 'We approach marketing the way good editors approach a manuscript: with attention, intent, and respect for the work.' },
  { num: '02', title: 'Built to last', description: 'We do not chase trends. We build identities and systems that hold up over a career, not just a launch.' },
  { num: '03', title: 'Reader-centred', description: 'Every decision starts with your reader. Who they are, what they need, and where they already are.' },
  { num: '04', title: 'Practical by design', description: 'We deliver work you can actually use: templates, systems, and assets that fit a real publishing schedule.' },
];

export default function About() {
  return (
    <div className="margin-about studio-about-main">
      <section className="studio-about-intro">
        <h1>It's time to find your readers.</h1>
        <p className="margin-about-lead">We know books.</p>
        <div className="margin-about-copy"><p>Margin work with creatively bold clients who understand that good work needs more than talent alone to sell. Branding and marketing are how stories travel, how readers recognise what matters to them, and how creative careers are sustained.</p><p>With over 20 years book marketing and design experience, we bring strategy and creative together to build work that feels intentional, distinctive, and owned, supporting books and book-led businesses as they launch and grow.</p></div>
      </section>
      <section className="margin-principles" aria-labelledby="margin-principles-title">
        <h2 id="margin-principles-title">What we believe</h2>
        <div className="studio-team margin-principles-strip">
          {principles.map(p=><div className="studio-team-tile margin-principle" key={p.title}><h3>{p.title}</h3><p>{p.description}</p></div>)}
        </div>
      </section>
      <section className="margin-about-contact"><h2>Want to work together?</h2><p>We take on a limited number of projects each quarter. Tell us about your book and your goals.</p><Link className="margin-contact-pill" to="/contact">Get in touch</Link></section>
    </div>
  );
}
