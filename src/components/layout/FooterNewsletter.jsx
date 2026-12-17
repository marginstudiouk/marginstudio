import React, { useState } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { callFunction } from '@/lib/supabaseClient';
import { Link } from 'react-router-dom';

const SESSION_KEY = 'margin_subscribed';

export default function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === '1'
  );

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await callFunction('send-subscriber-email', { email, newsletter_signup: true, marketing_opt_in: true });
      sessionStorage.setItem(SESSION_KEY, '1');
      setDone(true);
    } catch {
      setError('Unable to subscribe. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <p className="font-mono text-xs tracking-widest uppercase text-primary mt-6">
        You're on the list
      </p>
    );
  }

  return (
    <div className="mt-6">
      <p className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-3">Sign up to the newsletter</p>
      <form onSubmit={submit} className="flex items-center gap-2 max-w-sm">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        className="flex-1 min-w-0 bg-background px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-primary"
      />
      <button
        type="submit"
        aria-label="Subscribe to the newsletter"
        disabled={submitting}
        className="inline-flex items-center justify-center font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors px-4 py-2.5"
      >
        {submitting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Mail className="w-3.5 h-3.5" />
        )}
      </button>
      </form>
      <p className="text-xs font-sans leading-relaxed mt-2">By signing up, you agree to receive MARGIN news, resources and offers by email. Unsubscribe at any time. Read our <Link to="/privacy-policy" className="font-semibold">Privacy Policy</Link>.</p>
      {error && <p role="alert" className="text-xs mt-2">{error}</p>}
    </div>
  );
}
