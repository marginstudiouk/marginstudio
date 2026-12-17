import "./commercial-pages.css";
import React, { useState, useEffect } from 'react';
import { supabase, callFunction } from '@/lib/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/CartContext';
import { useQuery } from '@tanstack/react-query';
import { Download, Package, Loader2, Mail } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function Library() {
  const { user } = useAuth();
  const { clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    if (searchParams.get('checkout') === 'success') {
      clearCart();
    }
  }, [searchParams, clearCart]);

  const { data: purchases = [], isLoading, refetch } = useQuery({
    queryKey: ['purchases', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('*, product:products(name, cover_image_url, category)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const handleDownload = async (purchase) => {
    setDownloadingId(purchase.id);
    try {
      const { url } = await callFunction('get-download-link', { purchase_id: purchase.id });
      window.open(url, '_blank', 'noopener');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Could not generate a download link.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="margin-commerce margin-commerce-library">
      <section className="margin-commerce-intro"><div className="margin-commerce-centre">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-16">
          <h1 className="font-display text-6xl md:text-8xl tracking-wide text-foreground leading-[0.9] mb-4">
            My resources
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md leading-relaxed mt-4">
            Your purchased kits, systems, and templates. Each one can be downloaded up to 5 times.
          </p>
          {searchParams.get('checkout') === 'success' && (
            <p className="font-mono text-xs tracking-widest uppercase text-primary mt-6">
              Payment received. Your item is below.
            </p>
          )}
        </motion.div>

      </div></section>
      <section className="margin-commerce-content" aria-label="Purchased resources" tabIndex={0}>
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : purchases.length === 0 ? (
          <div className="margin-commerce-library-empty">
            <p className="font-mono text-xs text-muted-foreground tracking-widest uppercase mb-6">
              No resources purchased yet
            </p>
            <Link
              to="/shop"
              className="font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors px-6 py-3 inline-block"
            >
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="margin-commerce-library-grid">
            {purchases.map((item, i) => {
              const isPremadeCover = item.product?.category === 'premade_covers';
              const remaining = item.max_downloads - item.download_count;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="margin-commerce-library-item"
                >
                  <div className="margin-commerce-library-art">
                    {item.product?.cover_image_url ? (
                      <div className="margin-commerce-library-image">
                        <img src={item.product.cover_image_url} alt={item.product_name} className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="margin-commerce-library-image is-empty" />
                    )}
                    <div>
                      <h3 className="font-sans text-sm font-medium text-foreground">{item.product_name}</h3>
                      {isPremadeCover ? (
                        <>
                          <p className="font-mono text-xs text-muted-foreground mt-1">
                            £{item.amount_paid} · Order #{item.id}
                          </p>
                          <p className="font-sans text-xs text-muted-foreground mt-3 max-w-md leading-relaxed">
                            Email <a href="mailto:hello@marginstudio.co.uk" className="text-foreground underline">hello@marginstudio.co.uk</a> with your order number above and your book title, author name, and subtitle or series information if applicable. For paperback orders, also include your final page count, trim size, and paper colour.
                          </p>
                        </>
                      ) : (
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          £{item.amount_paid} · {remaining} of {item.max_downloads} downloads left
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    {isPremadeCover ? (
                      <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase flex items-center gap-2">
                        <Mail className="w-3 h-3" />
                        Email us
                      </span>
                    ) : remaining > 0 ? (
                      <button
                        onClick={() => handleDownload(item)}
                        disabled={downloadingId === item.id}
                        className="font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors px-4 py-2 flex items-center gap-2"
                      >
                        {downloadingId === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                        {downloadingId === item.id ? 'Preparing' : 'Download'}
                      </button>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground/50 tracking-widest uppercase">
                        Limit reached
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}