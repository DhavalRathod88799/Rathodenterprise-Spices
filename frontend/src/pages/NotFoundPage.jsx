import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="pt-44 pb-32 bg-forest-900 min-h-screen" data-testid="not-found-page">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <p className="text-gold text-xs font-bold uppercase tracking-[0.28em] mb-4">404 — Page Not Found</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-5">
          This page seems to have been shipped elsewhere.
        </h1>
        <p className="text-forest-100/85 mb-10">
          The link you followed no longer exists. Head back home, or explore our Indian spice exports.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/"
            data-testid="not-found-home-btn"
            className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300"
          >
            Back to Home
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link
            to="/our-products"
            data-testid="not-found-spices-btn"
            className="inline-flex items-center justify-center rounded-full border border-gold/60 px-7 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors duration-300"
          >
            View Our Products
          </Link>
        </div>
      </div>
    </section>
  );
}
