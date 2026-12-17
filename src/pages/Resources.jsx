import './editorial-index.css';
import React from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import ResourceCard from '@/components/resources/ResourceCard';

export default function Resources() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['free-resources'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_free', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="margin-editorial-page margin-resources-page">
      <div className="margin-editorial-width">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="margin-editorial-heading"
        >
          <h1 className="font-display text-6xl md:text-8xl tracking-wide text-foreground mb-4 leading-[0.9]">
            Resources
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md leading-relaxed mt-4">
            A small library of free tools, templates, and guides for authors. Pop your email in once per download and it'll land in your inbox and unlock instantly.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="margin-catalogue-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/3] bg-secondary/50 mb-5 rounded-[8px]" />
                <div className="h-4 bg-secondary/50 w-2/3 mb-2" />
                <div className="h-3 bg-secondary/50 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
              No free resources yet. Check back soon.
            </p>
          </div>
        ) : (
          <div className="margin-catalogue-grid">
            {products.map((product, i) => (
              <div key={product.id} className="margin-catalogue-item"><ResourceCard product={product} index={i} /></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
