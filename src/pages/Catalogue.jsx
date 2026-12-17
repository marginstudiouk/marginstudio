import React, { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import './catalogue-split.css';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'diy_kits', label: 'DIY Kits' },
  { value: 'templates', label: 'Templates' },
  { value: 'premade_covers', label: 'Premade Covers' },
  { value: 'elements', label: 'Elements' },
];
const intros = {
  shop: 'Structured systems, kits, and templates built to help authors market their books with clarity and consistency.',
  resources: "A small library of free tools, templates, and guides for authors. Pop your email in once per download and it'll land in your inbox and unlock instantly.",
};

function CatalogueItem({ product, free }) {
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const displayPrice = hasVariants ? Math.min(...product.variants.map(v => Number(v.price) || 0)) : product.price;
  return <article className="margin-split-catalogue-item">
    <Link to={`/product/${product.slug}`} className="margin-split-catalogue-link">
      {product.cover_image_url && <img src={product.cover_image_url} alt={product.name} loading="lazy" className={product.sold_out ? 'is-sold' : undefined} />}
      <div className="margin-split-catalogue-caption">
        <h2>{product.name}</h2>
        {!free && <span>{product.sold_out ? 'Sold out' : `${hasVariants ? 'From ' : ''}£${displayPrice}`}</span>}
      </div>
      {product.short_description && <p>{product.short_description}</p>}
    </Link>
  </article>;
}

export default function Catalogue({ free = false }) {
  const [params, setParams] = useSearchParams();
  const scroll = useRef(null);
  const title = free ? 'Resources' : 'Shop';
  const { data: products = [], isLoading, isError, refetch } = useQuery({
    queryKey: [free ? 'free-resources' : 'products'],
    queryFn: async () => {
      let query = supabase.from('products').select('*');
      if (free) query = query.eq('is_free', true);
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
  const items = products.filter(p => free ? p.is_free : !p.is_free);
  const filters = free ? categories.filter(c => c.value === 'all' || items.some(p => p.category === c.value)) : categories;
  const selected = params.get('category') || 'all';
  const active = filters.some(c => c.value === selected) ? selected : 'all';
  const filtered = active === 'all' ? items : items.filter(p => p.category === active);
  useEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [active, free]);
  function selectCategory(value) {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('category'); else next.set('category', value);
    setParams(next, { replace: true });
  }
  const firstRow = filters.slice(0,3);
  const secondRow = filters.slice(3);
  return <div className={`margin-split-catalogue${free ? ' is-resources' : ''}`}>
    <section className="margin-split-catalogue-intro">
      <div className="margin-split-catalogue-centre">
        <h1>{title}</h1>
        <p>{intros[free ? 'resources' : 'shop']}</p>
        {filters.length > 1 && <div className="margin-split-catalogue-filters" role="group" aria-label={`${title} categories`}>
          {[firstRow, secondRow].filter(row => row.length).map((row,i) => <div key={i} className="margin-split-catalogue-filter-row">
            {row.map(c => <button type="button" key={c.value} aria-pressed={active === c.value} onClick={() => selectCategory(c.value)}>{c.label}</button>)}
          </div>)}
        </div>}
      </div>
    </section>
    <section className="margin-split-catalogue-scroll" ref={scroll} aria-label={`${title} catalogue`} tabIndex={0}>
      {isLoading ? <p role="status" className="margin-split-catalogue-state">Loading {title.toLowerCase()}…</p> : isError ? <div className="margin-split-catalogue-state"><p>Unable to load {title.toLowerCase()}.</p><button type="button" onClick={() => refetch()}>Try again</button></div> : !filtered.length ? <p className="margin-split-catalogue-state">{free ? 'No free resources in this category yet. Check back soon.' : 'No products in this category yet.'}</p> : <div className="margin-split-catalogue-grid">
        {filtered.map(product => <CatalogueItem key={product.id} product={product} free={free} />)}
      </div>}
    </section>
  </div>;
}
