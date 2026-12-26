import { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toaster } from './components/ui/sonner';
import { RfqBasketProvider } from './context/RfqBasketContext';
import { RfqBasketDrawer } from './components/RfqBasketDrawer';
import { WhatsAppAssistant } from './components/WhatsAppAssistant';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminEnquiriesPage from './pages/AdminEnquiriesPage';
import InternationalTradePage from './pages/InternationalTradePage';
import OurSpicesPage from './pages/OurSpicesPage';
import SpiceDetailPage from './pages/SpiceDetailPage';
import RequestQuotePage from './pages/RequestQuotePage';
import KnowledgeCentrePage from './pages/KnowledgeCentrePage';
import FaqPage from './pages/FaqPage';
import NotFoundPage from './pages/NotFoundPage';

/** Scrolls to #section links (e.g. /international-trade#export-capabilities), otherwise to top. */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

function App() {
  return (
    <RfqBasketProvider>
      <BrowserRouter>
        <div className="App">
          <ScrollManager />
          <Header />
          <RfqBasketDrawer />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/international-trade" element={<InternationalTradePage />} />
            <Route path="/our-products" element={<OurSpicesPage />} />
            <Route path="/our-spices" element={<Navigate to="/our-products" replace />} />
            <Route path="/spices/:slug" element={<SpiceDetailPage />} />
            <Route path="/request-quote" element={<RequestQuotePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
            <Route path="/knowledge-centre" element={<KnowledgeCentrePage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Footer />
          <WhatsAppAssistant />
          <Toaster />
        </div>
      </BrowserRouter>
    </RfqBasketProvider>
  );
}

export default App;
