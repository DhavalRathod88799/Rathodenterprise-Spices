import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero, SpiceSectionHeader } from '../components/spice/SpicePageHero';
import { SpiceCard } from '../components/spice/SpiceCard';
import { spices } from '../data/spices';
import { images } from '../lib/images';

export default function OurSpicesPage() {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState('');
  const shown = spices.filter(
    (s) =>
      `${s.name} ${s.hindiName} ${s.botanical}`.toLowerCase().includes(query.trim().toLowerCase()) &&
      s.forms.join(' ').includes(form),
  );
  return (
    <>
      <Seo
        title="Our Products | Bulk Indian Spices Catalogue, Rathod Enterprise"
        description="Indian spice products catalogue: cumin seeds, coriander seeds, fennel, turmeric, red chilli, black pepper, cardamom, fenugreek and mustard seeds — whole and powder forms for international buyers."
        keywords="Bulk Indian Spices, Indian Cumin Seeds Supplier, Indian Coriander Seeds Supplier, Indian Turmeric Exporter, Indian spice products, whole spices India, ground spices supplier"
      />

      <SpicePageHero
        overline="Our Products"
        title="Indian Spice Exports"
        subtitle="Nine signature spices sourced from India’s growing belts — offered whole or ground, with sampling and specification coordination for every buyer."
        image={images.spiceMarketPowders}
        imageAlt="Bulk Indian spices catalogue — whole and ground spices exported from India by Rathod Enterprise"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/request-quote"
            data-testid="spices-hero-quote-cta"
            className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300"
          >
            Request a Quote
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link
            to="/international-trade"
            data-testid="spices-hero-trade-cta"
            className="inline-flex items-center justify-center rounded-full border border-gold/60 px-7 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors duration-300"
          >
            How We Work
          </Link>
        </div>
      </SpicePageHero>

      <section className="py-24 bg-cream min-h-screen" data-testid="spices-catalogue">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            title="Our Products"
            subtitle="Every enquiry is coordinated individually — product forms, quality expectations, packaging and destination are agreed with you before contracting."
          />

          <div className="flex flex-col sm:flex-row gap-3 mb-8" data-testid="spices-filters">
            <input
              type="search"
              aria-label="Search spices"
              data-testid="spices-search-input"
              placeholder="Search by name, e.g. jeera"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 h-12 rounded-xl bg-white border border-[#D5DECD] px-4 text-forest-900 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
            />
            <select
              aria-label="Filter by form"
              data-testid="spices-form-filter"
              value={form}
              onChange={(e) => setForm(e.target.value)}
              className="h-12 rounded-xl bg-white border border-[#D5DECD] px-4 text-forest-900 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
            >
              <option value="">All forms</option>
              <option value="Whole">Whole</option>
              <option value="Powder">Ground / powder</option>
              <option value="Crushed">Crushed</option>
            </select>
          </div>
          {shown.length === 0 && (
            <p role="status" className="mb-8 text-forest-700/90" data-testid="spices-empty-filter">
              No matching spice. You can still ask us about it through Request a Quote.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {shown.map((spice, i) => (
              <SpiceCard key={spice.slug} spice={spice} index={i} />
            ))}
          </div>

          <div className="mt-16 rounded-2xl border border-gold/40 bg-white p-8 flex flex-col md:flex-row items-start md:items-center gap-6" data-testid="spices-sample-note">
            <div className="inline-flex w-14 h-14 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
              <Leaf className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif text-2xl font-bold text-forest-900 mb-1">
                Not sure which grade fits your market?
              </h3>
              <p className="text-forest-700/85 text-sm leading-relaxed">
                Request product samples before contracting — we dispatch samples by international
                courier so you can evaluate quality first-hand. Specifications, packaging and
                quantities are coordinated buyer by buyer; we make no unverifiable claims.
              </p>
            </div>
            <Link
              to="/request-quote?type=product_samples"
              data-testid="spices-request-samples-btn"
              className="btn-shine shrink-0 inline-flex items-center justify-center rounded-full bg-forest-800 px-7 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
            >
              Request Product Samples
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
