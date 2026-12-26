import React, { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useRfqBasket } from '../context/RfqBasketContext';

export const navItems = [
  { label: 'Home', path: '/', testId: 'home' },
  { label: 'About Us', path: '/about', testId: 'about' },
  { label: 'Trade', path: '/international-trade', testId: 'intl-trade' },
  { label: 'Products', path: '/our-products', testId: 'our-products' },
  { label: 'Guides', path: '/knowledge-centre', testId: 'knowledge-centre' },
  { label: 'FAQ', path: '/faq', testId: 'faq' },
  { label: 'Contact', path: '/contact', testId: 'contact' },
];

export const Wordmark = ({ light = false, compact = false }) => (
  <span className="flex items-center gap-2.5 sm:gap-3 shrink-0" data-testid="brand-wordmark">
    <img
      src="/logo-mark.png"
      alt="Rathod Enterprise logo"
      className={`shrink-0 object-contain transition-[width,height] duration-300 ${
        compact ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-12 w-12 sm:h-14 sm:w-14'
      } ${light ? 'rounded-xl bg-white p-1 shadow-sm' : 'mix-blend-multiply'}`}
    />
    <span className="flex flex-col leading-none">
      <span className={`font-serif text-lg sm:text-xl 2xl:text-2xl font-bold tracking-tight whitespace-nowrap ${light ? 'text-white' : 'text-forest-900'}`}>
        Rathod <span className="text-gold-dark">Enterprise</span>
      </span>
      <span className={`mt-1 whitespace-nowrap text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] ${light ? 'text-gold' : 'text-forest-600'}`}>
        International Import &amp; Export
      </span>
    </span>
  </span>
);

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { items: basketItems, setIsOpen: setBasketOpen } = useRfqBasket();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  const go = (item) => {
    setOpen(false);
    navigate({ pathname: item.path, hash: item.hash || '' });
  };

  const isActive = (item) =>
    location.pathname === item.path && (item.hash ? location.hash === item.hash : !location.hash);

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        isScrolled ? 'bg-white/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(10,31,19,0.08)]' : 'bg-white/95 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex justify-between items-center gap-4 transition-[height] duration-500 ${isScrolled ? 'h-[72px]' : 'h-20'}`}>
          <Link to="/" data-testid="header-logo" aria-label="Rathod Enterprise home" className="shrink-0">
            <Wordmark compact={isScrolled} />
          </Link>

          <nav className="hidden xl:flex items-center justify-center gap-3.5 2xl:gap-6 min-w-0">
            {navItems.map((item) => (
              <button
                key={item.testId}
                data-testid={`nav-${item.testId}`}
                onClick={() => go(item)}
                className={`relative py-2 text-[12.5px] 2xl:text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-300 ${
                  isActive(item) ? 'text-forest-900' : 'text-forest-700/70 hover:text-forest-900'
                }`}
              >
                {item.label}
                {isActive(item) && (
                  <motion.span layoutId="nav-underline" className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gold" />
                )}
              </button>
            ))}
          </nav>

          <div className="hidden xl:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setBasketOpen(true)}
              data-testid="header-basket-button"
              aria-label="Open RFQ basket"
              className="relative inline-flex items-center gap-1.5 rounded-full border border-forest-800/25 bg-white px-3.5 py-2 text-[12.5px] font-bold text-forest-900 hover:border-gold hover:text-gold-dark transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>RFQ</span>
              {basketItems.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-gold px-1 text-[10px] font-bold text-forest-900">
                  {basketItems.length}
                </span>
              )}
            </button>
            <Link
              to="/request-quote"
              data-testid="header-cta"
              className="btn-shine inline-flex items-center whitespace-nowrap rounded-full bg-forest-800 px-4 2xl:px-5 py-2.5 text-[13px] 2xl:text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
            >
              Request a Quote
            </Link>
          </div>

          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen(!open)}
            className="xl:hidden p-2 text-forest-900"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <motion.div style={{ scaleX: progress }} className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-forest-600 via-gold to-gold-light" />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="xl:hidden overflow-hidden bg-white border-t border-[#EBE6DC]"
            data-testid="mobile-menu"
          >
            <div className="px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.testId}
                  data-testid={`mobile-nav-${item.testId}`}
                  onClick={() => go(item)}
                  className="block w-full text-left px-4 py-3 rounded-xl font-semibold text-forest-800 hover:bg-cream transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/request-quote"
                data-testid="mobile-nav-quote"
                className="mt-2 flex justify-center rounded-full bg-forest-800 py-3 text-sm font-bold text-cream"
              >
                Request a Quote
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
