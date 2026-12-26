import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Mail, Phone, Anchor, FileCheck2, Plane, Container, Globe2, MapPin, Layers, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { Seo } from '../components/Seo';
import { SpicePageHero, SpiceSectionHeader } from '../components/spice/SpicePageHero';
import { SpiceCard } from '../components/spice/SpiceCard';
import { TrustGrid } from '../components/spice/TrustGrid';
import { spices, PACKAGING_OPTIONS } from '../data/spices';
import { images } from '../lib/images';
import { EXPORT_WHATSAPP_URL, EXPORT_EMAIL, EXPORT_PHONES } from '../lib/contact';
import { Reveal } from '../components/motion';

const whyIndia = [
  {
    Icon: Globe2,
    title: 'A Global Spice Origin',
    text: 'India is widely recognised as one of the world’s largest producers and exporters of spices, with a centuries-old spice trading tradition.',
  },
  {
    Icon: MapPin,
    title: 'Diverse Growing Regions',
    text: 'Distinct agro-climatic belts, from Gujarat and Rajasthan to Kerala and Andhra Pradesh, each known for particular spices.',
  },
  {
    Icon: Layers,
    title: 'Whole & Ground Forms',
    text: 'Most Indian spices can be sourced as whole seeds, pods or fingers, or as ground powder, to suit processors, packers and retailers.',
  },
  {
    Icon: Landmark,
    title: 'Established Trade Hubs',
    text: 'Long-established spice markets and major sea ports make it practical to source and ship from India to buyers worldwide.',
  },
];

const exportProcess = [
  { title: 'Share Your Requirement', text: 'Tell us the products, quantity, packaging and destination port through our enquiry form or WhatsApp.' },
  { title: 'Specification Discussion', text: 'We discuss form, grade and quality expectations with you and with our supply partners.' },
  { title: 'Sample Evaluation', text: 'Where useful, samples are dispatched by courier so you can evaluate the product first-hand.' },
  { title: 'Quotation & Terms', text: 'You receive a coordinated quotation, with packaging and trade terms (FOB, CIF or CFR) agreed in advance.' },
  { title: 'Sourcing & Packing', text: 'The order is sourced and packed in your agreed packaging format.' },
  { title: 'Documentation & Shipment', text: 'Export documents are coordinated and the consignment is shipped to your destination port.' },
];

const capabilities = [
  {
    Icon: Anchor,
    title: 'Shipment Routes',
    text: 'Coordination of shipments through India’s major sea gateways — including Mundra and Nhava Sheva — routed to your destination port.',
  },
  {
    Icon: Container,
    title: 'Freight Modes',
    text: 'Sea freight (FCL / LCL) for bulk consignments, with air freight options for samples and urgent shipments.',
  },
  {
    Icon: FileCheck2,
    title: 'Trade Terms',
    text: 'FOB, CIF and CFR arrangements discussed transparently and agreed with you before any contract is signed.',
  },
  {
    Icon: Plane,
    title: 'Documentation',
    text: 'Commercial invoice, packing list, bill of lading and Certificate of Origin coordinated with shipment partners.',
  },
];

export default function InternationalTradePage() {
  return (
    <>
      <Seo
        title="Indian Spice Exporter | International Import & Export — Rathod Enterprise"
        description="Authentic Indian Spices. Connecting Global Markets. Rathod Enterprise connects international buyers with Indian spice sourcing — cumin seeds, turmeric, coriander and more — with quality coordination and export support."
        keywords="Indian Spice Exporter, Spice Export from India, Indian Spice Sourcing, Bulk Indian Spices, Indian Cumin Seeds Supplier, Indian Turmeric Exporter, Indian Coriander Seeds Supplier"
      />

      <SpicePageHero
        overline="International Import & Export"
        title="Authentic Indian Spices. Connecting Global Markets."
        subtitle="Rathod Enterprise connects international buyers with Indian spice sourcing opportunities through product-focused sourcing, quality coordination, and export support."
        image={images.spiceTradeHero}
        imageAlt="Assorted Indian spices in bowls at a market — spice export from India by Rathod Enterprise"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/our-products"
            data-testid="intl-hero-spices-cta"
            className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300"
          >
            Explore Our Products
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link
            to="/request-quote"
            data-testid="intl-hero-quote-cta"
            className="inline-flex items-center justify-center rounded-full border border-gold/60 px-7 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors duration-300"
          >
            Request a Quote
          </Link>
        </div>
      </SpicePageHero>

      {/* Overview */}
      <section className="py-24 bg-cream" data-testid="intl-overview">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <Reveal>
              <p className="text-gold-dark text-xs font-bold uppercase tracking-[0.28em] mb-4">
                International Trade Overview
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-forest-900 mb-6 leading-snug">
                Sourcing Indian spices, the professional way.
              </h2>
              <div className="space-y-4 text-forest-700/90 leading-relaxed">
                <p>
                  India grows and trades more spices than any other nation on earth. For
                  international buyers, however, sourcing from India can be complex — multiple
                  origins, varying grades, and documentation requirements.
                </p>
                <p>
                  Rathod Enterprise acts as your coordination partner on the ground: we source
                  products through established supply chains, coordinate specification and quality
                  discussions, arrange sample evaluation, and support export documentation and
                  shipment logistics — so you deal with one accountable counterpart.
                </p>
                <p className="text-sm text-forest-700/70 italic">
                  We present our services exactly as they are — sourcing, coordination and export
                  support — without claiming certifications or capabilities we have not verified.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="relative rounded-3xl overflow-hidden border border-[#EBE6DC] shadow-[0_30px_60px_-25px_rgba(10,31,19,0.35)]">
                <img
                  src={images.spiceMarketPowders}
                  alt="Colourful Indian spice powders at a market stall — bulk Indian spices sourcing by Rathod Enterprise"
                  className="w-full h-[420px] object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-900/85 to-transparent p-6">
                  <p className="text-cream font-serif text-xl">From India’s spice belts to your port</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Indian Spice Products preview */}
      <section className="py-24 bg-white" data-testid="intl-products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            title="Our Products"
            subtitle="Nine signature Indian spices, sourced in whole and powder forms and coordinated to your requirements."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {spices.slice(0, 6).map((spice, i) => (
              <SpiceCard key={spice.slug} spice={spice} index={i} />
            ))}
          </div>
          <Reveal className="text-center mt-14">
            <Link
              to="/our-products"
              data-testid="intl-view-full-catalogue"
              className="btn-shine inline-flex items-center rounded-full bg-forest-800 px-8 py-4 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
            >
              View the Full Catalogue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Why Source from India */}
      <section className="py-24 bg-cream" data-testid="intl-why-india">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            title="Why Source from India"
            subtitle="India offers international buyers a rare combination of variety, origin heritage and trade infrastructure."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyIndia.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.07} y={18}>
                <div data-testid={`why-india-card-${i}`} className="h-full rounded-2xl bg-white border border-[#EBE6DC] p-7 hover:border-gold/60 hover:shadow-[0_18px_40px_-16px_rgba(10,31,19,0.2)] transition-[box-shadow,border-color] duration-300">
                  <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-gold/15 text-gold-dark mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-forest-900 mb-2">{title}</h3>
                  <p className="text-sm text-forest-700/85 leading-relaxed">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Our Export Process */}
      <section className="py-24 bg-white" data-testid="intl-export-process">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            title="Our Export Process"
            subtitle="A clear, step-by-step process from your first enquiry to shipment."
          />
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exportProcess.map((step, i) => (
              <Reveal key={step.title} delay={(i % 3) * 0.07} y={18}>
                <li data-testid={`export-step-${i}`} className="relative h-full rounded-2xl bg-cream border border-[#EBE6DC] p-7 overflow-hidden">
                  <span aria-hidden="true" className="absolute -right-2 -top-5 font-serif text-8xl font-bold text-gold/15 select-none">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="relative inline-flex w-9 h-9 items-center justify-center rounded-full bg-forest-800 text-gold text-sm font-bold mb-5">
                    {i + 1}
                  </span>
                  <h3 className="relative font-display text-lg font-bold text-forest-900 mb-2">{step.title}</h3>
                  <p className="relative text-sm text-forest-700/85 leading-relaxed">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Quality & Packaging */}
      <section id="sourcing-supply" className="py-24 bg-sand scroll-mt-20" data-testid="intl-quality-sourcing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustGrid />
        </div>
      </section>

      {/* Export Capabilities */}
      <section id="quality-packaging" className="py-24 bg-white scroll-mt-20" data-testid="intl-quality-packaging">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader title="Quality & Packaging" subtitle="Quality expectations and packaging are agreed with you before any order is confirmed." />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-3xl bg-cream border border-[#EBE6DC] p-8 lg:p-10" data-testid="quality-card">
              <h3 className="font-serif text-2xl font-bold text-forest-900 mb-4">Quality Coordination</h3>
              <ul className="space-y-3 text-sm text-forest-700/90 leading-relaxed list-disc pl-5">
                <li>Product form, grade and cleanliness expectations discussed with you and our supply partners.</li>
                <li>Samples dispatched by international courier for your evaluation before contracting.</li>
                <li>Quality-related documents (for example Certificate of Origin, phytosanitary and analysis certificates) coordinated through authorised channels where required.</li>
              </ul>
            </div>
            <div className="rounded-3xl bg-cream border border-[#EBE6DC] p-8 lg:p-10" data-testid="packaging-card">
              <h3 className="font-serif text-2xl font-bold text-forest-900 mb-4">Packaging Options</h3>
              <ul className="flex flex-wrap gap-2 mb-4">
                {PACKAGING_OPTIONS.filter((p) => p !== 'Please advise').map((p) => (
                  <li key={p} className="rounded-full bg-white border border-[#D5DECD] px-3.5 py-1.5 text-xs font-semibold text-forest-700">{p}</li>
                ))}
              </ul>
              <p className="text-sm text-forest-700/80">Packaging format, labelling and markings are confirmed per order.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="export-capabilities" className="relative py-24 bg-forest-900 overflow-hidden scroll-mt-20" data-testid="intl-export-capabilities">
        <img
          src={images.spicePort}
          alt="Container ship at port — export shipment coordination by Rathod Enterprise, spice export from India"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900 via-forest-900/85 to-forest-950" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            light
            title="Export Capabilities"
            subtitle="Coordination that moves your consignment from an Indian spice belt to your destination port."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map(({ Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                data-testid={`capability-card-${i}`}
                className="rounded-2xl border border-gold/25 bg-white/[0.05] backdrop-blur-sm p-6 hover:border-gold/60 transition-colors duration-300"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gold/15 text-gold mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-forest-100/85 leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* International Buyer Contact */}
      <section className="py-24 bg-cream" data-testid="intl-buyer-contact">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader
            title="International Buyer Contact"
            subtitle="Talk directly with our export desk in Ahmedabad, India — or send your requirement in writing."
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Reveal>
              <div
                data-testid="intl-contact-email-card"
                className="h-full rounded-2xl bg-white border border-[#EBE6DC] p-8 hover:border-gold/60 transition-colors duration-300"
              >
                <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-600 mb-5">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-forest-900 mb-2">Business Email</h3>
                <a href={`mailto:${EXPORT_EMAIL}`} className="text-forest-700 hover:text-gold-dark break-all text-sm">
                  {EXPORT_EMAIL}
                </a>
                <p className="text-xs text-forest-700/60 mt-3">Export enquiries — responded to within 1–2 working days.</p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div
                data-testid="intl-contact-phone-card"
                className="h-full rounded-2xl bg-white border border-[#EBE6DC] p-8 hover:border-gold/60 transition-colors duration-300"
              >
                <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-600 mb-5">
                  <Phone className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-forest-900 mb-3">Call Our Export Desk</h3>
                <div className="space-y-2.5">
                  {EXPORT_PHONES.map((p, i) => (
                    <div key={p.number}>
                      <p className="text-[11px] uppercase tracking-wider font-bold text-forest-700/60">{p.label}</p>
                      <a href={`tel:${p.number.replace(/\s/g, '')}`} data-testid={`intl-phone-${i}`} className="text-forest-700 hover:text-gold-dark text-sm">
                        {p.number}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div
                data-testid="intl-contact-whatsapp-card"
                className="h-full rounded-2xl bg-forest-900 border border-forest-800 p-8"
              >
                <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-gold/15 text-gold mb-5">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">WhatsApp Enquiry</h3>
                <p className="text-sm text-forest-100/85 mb-5">
                  Chat directly with our export desk on WhatsApp: +91 8200062720.
                </p>
                <a
                  href={EXPORT_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="intl-whatsapp-btn"
                  className="btn-shine inline-flex items-center justify-center w-full rounded-full bg-gold px-6 py-3 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat on WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative py-20 bg-forest-950" data-testid="intl-cta-band">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to source Indian spices?
          </h2>
          <p className="text-forest-100/85 mb-8">
            Share your requirement — products, quantity, packaging and destination port — and our
            export desk will come back with a coordinated proposal.
          </p>
          <Link
            to="/request-quote"
            data-testid="intl-cta-quote-btn"
            className="btn-shine inline-flex items-center rounded-full bg-gold px-9 py-4 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300"
          >
            Request a Quote
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    </>
  );
}
