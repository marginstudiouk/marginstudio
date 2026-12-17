import { lazy, Suspense } from 'react';
import SiteSeo from "./components/SiteSeo";
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import { CartProvider } from '@/lib/CartContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';

import SiteLayout from './components/layout/SiteLayout';
import Home from './pages/Home';
const Shop = lazy(() => import('./pages/Shop'));
const Resources = lazy(() => import('./pages/Resources'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Library = lazy(() => import('./pages/Library'));
const LegacyService = lazy(() => import('./pages/LegacyService'));
const AudienceJourney = lazy(() => import('./pages/AudienceJourney'));

const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ = lazy(() => import('./pages/FAQ'));
const LegacyPackage = lazy(() => import('./pages/LegacyPackage'));

const Account = lazy(() => import('./pages/Account'));
const Journal = lazy(() => import('./pages/Journal'));
const JournalDetail = lazy(() => import('./pages/JournalDetail'));
const Admin = lazy(() => import('./pages/Admin'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const StudioLogin = lazy(() => import('./pages/StudioLogin'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <SiteSeo />
            <Suspense fallback={<div role="status" aria-label="Loading page" />}>
            <Routes>
              <Route element={<SiteLayout />}>
                {/* Public */}
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/resources" element={<Resources />} />
                <Route path="/case-studies/:slug" element={<CaseStudy />} />
                <Route path="/product/:slug" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/authors" element={<AudienceJourney audience="authors" />} />
                <Route path="/publishers" element={<AudienceJourney audience="publishers" />} />
                <Route path="/bookish-brands" element={<AudienceJourney audience="bookish-brands" />} />
                <Route path="/services" element={<LegacyService />} />
                <Route path="/services/:slug" element={<LegacyService />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/packages" element={<LegacyPackage />} />
                <Route path="/packages/:slug" element={<LegacyPackage />} />
                <Route path="/journal" element={<Journal />} />
                <Route path="/journal/:slug" element={<JournalDetail />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/studio-login" element={<StudioLogin />} />

                {/* Logged-in customers (and admin) */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/account" element={<Account />} />
                  <Route path="/library" element={<Library />} />
                </Route>

                {/* Admin only */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<Admin />} />
                </Route>
              </Route>
              <Route path="*" element={<PageNotFound />} />
            </Routes>
            </Suspense>
          </Router>
          <Toaster />
        </QueryClientProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App