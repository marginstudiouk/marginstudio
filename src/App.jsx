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
import Shop from './pages/Shop';
import Resources from './pages/Resources';
import CaseStudy from './pages/CaseStudy';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Library from './pages/Library';
import Services from './pages/Services';
import AudienceJourney from './pages/AudienceJourney';
import ServiceDetail from './pages/ServiceDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Packages from './pages/Packages';
import PackageDetail from './pages/PackageDetail';
import Account from './pages/Account';
import Journal from './pages/Journal';
import JournalDetail from './pages/JournalDetail';
import Admin from './pages/Admin';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import StudioLogin from './pages/StudioLogin';
import ResetPassword from './pages/ResetPassword';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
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
                <Route path="/services" element={<Services />} />
                <Route path="/services/:slug" element={<ServiceDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/packages" element={<Packages />} />
                <Route path="/packages/:slug" element={<PackageDetail />} />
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
          </Router>
          <Toaster />
        </QueryClientProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App