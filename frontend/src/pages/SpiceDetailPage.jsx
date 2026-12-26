import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, MessageCircle, Sprout, Package, Plus, Check, FileDown } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpiceCard } from '../components/spice/SpiceCard';
import { getSpiceBySlug, spices, PACKAGING_OPTIONS } from '../data/spices';
import { EXPORT_WHATSAPP_URL } from '../lib/contact';
import { useRfqBasket } from '../context/RfqBasketContext';

/** Reusable product detail page for every spice in the catalogue. */
export default function SpiceDetailPage() {
  const { slug } = useParams();
  const spice = getSpiceBySlug(slug);
  const { addItem, hasItem } = useRfqBasket();

  if (!spice) {
    return (
      <section className="pt-40 pb-32 bg-cream min-h-screen" data-testid="spice-not-found">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl font-bold text-forest-900 mb-4">Product not found</h1>
          <p className="text-forest-700/85 mb-8">
            The spice you are looking for is not in our catalogue. Browse the full collection
            instead.
          </p>
          <Link
            to="/our-products"
            data-testid="spice-not-found-back-btn"
            className="btn-shine inline-flex items-center rounded-full bg-forest-800 px-7 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
          >
            View All Spices
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    );
  }

  const related = spices.filter((s) => s.slug !== spice.slug).slice(0, 3);

  return (
    <>
      <Seo title={spice.seoTitle} description={spice.seoDescription} keywords={`${spice.name} supplier, ${spice.name} exporter, Indian spice sourcing, bulk ${spice.name}, spice export from India`} />

      <section className="pt-32 pb-16 bg-cream" data-testid="spice-detail-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8 text-xs font-semibold uppercase tracking-wider">
            <ol className="flex items-center gap-1.5 text-forest-700/60">
              <li><Link to="/" className="hover:text-gold-dark" data-testid="spice-breadcrumb-home">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
              <li><Link to="/our-products" className="hover:text-gold-dark" data-testid="spice-breadcrumb-spices">Our Products</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
              <li className="text-forest-900" aria-current="page">{spice.name}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div className="rounded-3xl overflow-hidden border border-[#EBE6DC] shadow-[0_30px_60px_-25px_rgba(10,31,19,0.3)]">
              <img
                src={spice.image}
                alt={spice.alt}
                className="w-full h-[380px] lg:h-[460px] object-cover"
              />
            </div>

            <div>
              <h1 className="font-serif text-4xl lg:text-5xl font-bold text-forest-900 leading-tight" data-testid="spice-detail-title">
                {spice.name}
              </h1>
              <p className="mt-3 text-clay italic text-base">
                {spice.hindiName} · <span className="not-italic">{spice.botanical}</span>
              </p>

              <p className="mt-6 text-lg text-forest-700/90 leading-relaxed">{spice.short}</p>

              <div className="mt-6 flex flex-wrap gap-2" data-testid="spice-detail-forms">
                {spice.forms.map((f) => (
                  <span
                    key={f}
                    className="text-xs uppercase tracking-wide font-semibold text-forest-700 bg-forest-50 border border-forest-100 rounded-full px-3.5 py-1.5"
                  >
                    {f}
                  </span>
                ))}
              </div>

              <div className="mt-8 space-y-4 text-forest-700/90 leading-relaxed" data-testid="spice-detail-description">
                {spice.long.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-9 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <Link
                  to={`/request-quote?product=${spice.slug}&type=request_quote`}
                  data-testid="spice-detail-quote-btn"
                  className="btn-shine inline-flex items-center justify-center whitespace-nowrap rounded-full bg-forest-800 px-6 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
                >
                  Request a Quote
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
                <button
                  type="button"
                  onClick={() => addItem(spice)}
                  data-testid="spice-detail-basket-btn"
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-full border px-6 py-3.5 text-sm font-bold transition-colors duration-300 ${
                    hasItem(spice.slug)
                      ? 'border-green-600 bg-green-50 text-green-800'
                      : 'border-forest-800/30 text-forest-800 hover:border-gold hover:text-gold-dark'
                  }`}
                >
                  {hasItem(spice.slug) ? <><Check className="w-4 h-4 mr-2" /> In RFQ Basket</> : <><Plus className="w-4 h-4 mr-2" /> Add to RFQ Basket</>}
                </button>
                <a
                  href={`/specs/${spice.slug}.pdf`}
                  download
                  data-testid="spice-detail-spec-pdf"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-forest-800/30 px-6 py-3.5 text-sm font-bold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300"
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  Spec Sheet (PDF)
                </a>
                <a
                  href={EXPORT_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="spice-detail-whatsapp-btn"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-forest-800/30 px-6 py-3.5 text-sm font-bold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp Enquiry
                </a>
              </div>

              <p className="mt-5 text-xs text-forest-700/60 leading-relaxed">
                No prices, grades or stock quantities are listed online — every requirement is
                quoted individually after specification and sample discussions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sourcing & coordination */}
      <section className="py-20 bg-sand" data-testid="spice-detail-sourcing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="rounded-3xl bg-white border border-[#EBE6DC] p-8 lg:p-10">
            <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-600 mb-6">
              <Sprout className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl lg:text-3xl font-bold text-forest-900 mb-4">
              Sourcing &amp; Origin
            </h2>
            <p className="text-forest-700/90 leading-relaxed">{spice.sourcing}</p>
            <p className="text-forest-700/90 leading-relaxed mt-4">
              Samples can be dispatched by international courier for evaluation before you confirm
              any order.
            </p>
          </div>
          <div className="rounded-3xl bg-white border border-[#EBE6DC] p-8 lg:p-10">
            <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-600 mb-6">
              <Package className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl lg:text-3xl font-bold text-forest-900 mb-4">
              Available Packaging Options
            </h2>
            <ul className="flex flex-wrap gap-2 mb-5" data-testid="spice-detail-packaging">
              {PACKAGING_OPTIONS.filter((p) => p !== 'Please advise').map((p) => (
                <li key={p} className="text-xs font-semibold text-forest-700 bg-cream border border-[#D5DECD] rounded-full px-3.5 py-1.5">
                  {p}
                </li>
              ))}
            </ul>
            <p className="text-forest-700/90 leading-relaxed">
              Packaging is agreed with each buyer and confirmed before contracting.
            </p>
            <p className="text-forest-700/90 leading-relaxed mt-4">
              Export documentation — commercial invoice, packing list, bill of lading and
              Certificate of Origin — is coordinated with shipment partners through India’s major
              ports.
            </p>
          </div>
        </div>
      </section>

      {/* Related products */}
      <section className="py-20 bg-cream" data-testid="spice-related">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-bold text-forest-900 mb-10 text-center">
            Explore More Indian Spices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {related.map((s, i) => (
              <SpiceCard key={s.slug} spice={s} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
