import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, Handshake, PackageCheck, MessageCircle } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero, SpiceSectionHeader } from '../components/spice/SpicePageHero';
import { SpiceCard } from '../components/spice/SpiceCard';
import { TrustGrid } from '../components/spice/TrustGrid';
import { CredentialsStrip } from '../components/spice/CredentialsStrip';
import { ExportProcessTimeline } from '../components/spice/ExportProcessTimeline';
import { Reveal } from '../components/motion';
import { spices } from '../data/spices';
import { images } from '../lib/images';
import { EXPORT_WHATSAPP_URL } from '../lib/contact';

const pillars = [
  { Icon: Globe2, title: 'International Buyers', text: 'We work with importers, wholesalers, food processors and packers looking to source from India.' },
  { Icon: Handshake, title: 'Indian Suppliers', text: 'We coordinate with supply partners across India’s principal spice-growing and trading regions.' },
  { Icon: PackageCheck, title: 'Export Support', text: 'Specifications, samples, packaging, documentation and shipment, coordinated in one place.' },
];

export default function HomePage() {
  return (
    <>
      <Seo
        title="Rathod Enterprise | Indian Spice Exporter | International Import & Export"
        description="Rathod Enterprise connects international buyers with Indian products and suppliers. Bulk Indian spices: cumin, coriander, fennel, turmeric, red chilli, black pepper, cardamom, fenugreek and mustard seeds."
        keywords="Indian Spice Exporter, Indian Cumin Seeds Supplier, Indian Turmeric Exporter, Indian Coriander Seeds Supplier, Bulk Indian Spices, Indian Spice Sourcing, Spice Export from India, Rathod Enterprise"
      />
      <SpicePageHero
        overline="Rathod Enterprise · International Import & Export"
        title="Connecting International Buyers with Indian Products & Suppliers."
        subtitle="Authentic Indian spices for global markets, with product-focused sourcing, quality coordination and export support from Ahmedabad, India."
        image={images.spiceTradeHero}
        imageAlt="Indian spices at a market: Rathod Enterprise, Indian spice exporter"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/our-products" data-testid="home-hero-products-cta" className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300">
            Explore Our Products <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link to="/request-quote" data-testid="home-hero-quote-cta" className="inline-flex items-center justify-center rounded-full border border-gold/60 px-7 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors duration-300">
            Request a Quote
          </Link>
        </div>
      </SpicePageHero>

      <section className="py-20 bg-cream" data-testid="home-pillars">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} y={18}>
              <div className="h-full rounded-2xl bg-white border border-[#EBE6DC] p-7" data-testid={`home-pillar-${i}`}>
                <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-gold/15 text-gold-dark mb-5"><Icon className="w-6 h-6" /></div>
                <h3 className="font-serif text-xl font-bold text-forest-900 mb-2">{title}</h3>
                <p className="text-sm text-forest-700/85 leading-relaxed">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <CredentialsStrip />

      <section className="py-24 bg-white" data-testid="home-products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader title="Indian Spice Exports" subtitle="Nine signature Indian spices, available whole or ground and coordinated to your requirements." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {spices.map((s, i) => <SpiceCard key={s.slug} spice={s} index={i} />)}
          </div>
        </div>
      </section>

      <section className="py-24 bg-sand" data-testid="home-services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><TrustGrid /></div>
      </section>

      <ExportProcessTimeline />

      <section className="py-20 bg-forest-950" data-testid="home-cta-band">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">Looking to source from India?</h2>
          <p className="text-forest-100/85 mb-8">Tell us the products, quantity, packaging and destination port, and our export desk will respond.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/request-quote" data-testid="home-cta-quote" className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-8 py-4 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300">Request a Quote <ArrowRight className="w-4 h-4 ml-2" /></Link>
            <a href="/Rathod-Enterprise-Company-Profile.pdf" download data-testid="home-cta-profile-pdf" className="inline-flex items-center justify-center rounded-full border border-white/30 px-8 py-4 text-sm font-bold text-white hover:border-gold hover:text-gold transition-colors duration-300">Company Profile (PDF)</a>
            <a href={EXPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-testid="home-cta-whatsapp" className="inline-flex items-center justify-center rounded-full border border-gold/60 px-8 py-4 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors duration-300"><MessageCircle className="w-4 h-4 mr-2" />WhatsApp +91 8200062720</a>
          </div>
        </div>
      </section>
    </>
  );
}
