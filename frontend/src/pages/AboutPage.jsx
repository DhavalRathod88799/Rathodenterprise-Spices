import { Link } from 'react-router-dom';
import { Eye, Target, Store, Factory, Package, ShoppingBasket, ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero, SpiceSectionHeader } from '../components/spice/SpicePageHero';
import { CredentialsStrip } from '../components/spice/CredentialsStrip';
import { Team } from '../components/Team';
import { Reveal } from '../components/motion';
import { images } from '../lib/images';

// "Our Clients": the buyer types we serve. No client names are claimed.
const buyerTypes = [
  { Icon: Store, title: 'Importers & Distributors', text: 'Businesses bringing Indian spices into their home markets.' },
  { Icon: ShoppingBasket, title: 'Wholesalers & Traders', text: 'Bulk buyers supplying retail, catering and food service.' },
  { Icon: Factory, title: 'Food Processors', text: 'Manufacturers using whole or ground spices as ingredients.' },
  { Icon: Package, title: 'Packers & Private Labels', text: 'Brands packing Indian spices under their own label.' },
];

export default function AboutPage() {
  return (
    <>
      <Seo
        title="About Us | Rathod Enterprise, International Import & Export, India"
        description="About Rathod Enterprise, Ahmedabad, India: an international trading company connecting overseas buyers with Indian spices and suppliers. Our vision, mission, the buyers we serve and our team."
      />
      <SpicePageHero
        overline="About Us"
        title="An Indian trading company built for international buyers."
        subtitle="Rathod Enterprise is a young, dynamic company based in Ahmedabad, Gujarat. We connect international buyers with Indian products and suppliers, starting with authentic Indian spices."
        image={images.spiceMarketPowders}
        imageAlt="Indian spice market: Rathod Enterprise, Indian spice sourcing"
      />

      <section className="py-24 bg-white" data-testid="about-intro">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <p className="text-gold-dark text-xs font-bold uppercase tracking-[0.28em] mb-4">Company Introduction</p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-forest-900 mb-6 leading-snug">One accountable partner on the ground in India.</h2>
            <div className="space-y-4 text-forest-700/90 leading-relaxed">
              <p>Sourcing from India can be complex: many growing regions, varying grades, and export paperwork. We handle that coordination for you.</p>
              <p>We source products through established supply chains, discuss specifications and quality with you, arrange samples, and coordinate packaging, export documentation and shipment.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <img src={images.spicePort} alt="Container ship at port: export shipment coordination by Rathod Enterprise" loading="lazy" className="w-full h-[380px] object-cover rounded-3xl border border-[#EBE6DC] shadow-[0_30px_60px_-25px_rgba(10,31,19,0.35)]" />
          </Reveal>
        </div>
      </section>

      <section className="py-24 bg-sand" data-testid="about-vision-mission">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader title="Our Vision & Mission" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <div className="rounded-3xl bg-forest-900 p-9 lg:p-11" data-testid="about-vision">
              <Eye className="w-9 h-9 text-gold mb-5" />
              <h3 className="font-serif text-2xl font-bold text-white mb-3">Our Vision</h3>
              <p className="text-forest-100/85 leading-relaxed">To be a trusted bridge between Indian producers and international buyers, known for honest communication and dependable coordination.</p>
            </div>
            <div className="rounded-3xl bg-white border border-[#EBE6DC] p-9 lg:p-11" data-testid="about-mission">
              <Target className="w-9 h-9 text-gold-dark mb-5" />
              <h3 className="font-serif text-2xl font-bold text-forest-900 mb-3">Our Mission</h3>
              <p className="text-forest-700/90 leading-relaxed">To give every buyer a clear, well-coordinated route to authentic Indian products, agreeing specifications, samples, packaging and shipment up front, without unverified claims.</p>
            </div>
          </div>
        </div>
      </section>

      <CredentialsStrip dark />

      <section id="our-clients" className="py-24 bg-white" data-testid="about-clients">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpiceSectionHeader title="Our Clients" subtitle="We work with buyers across the international spice trade, including:" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {buyerTypes.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.07} y={18}>
                <div className="h-full rounded-2xl bg-cream border border-[#EBE6DC] p-7" data-testid={`buyer-type-${i}`}>
                  <Icon className="w-8 h-8 text-gold-dark mb-4" />
                  <h3 className="font-display text-base font-bold text-forest-900 mb-2">{title}</h3>
                  <p className="text-sm text-forest-700/85 leading-relaxed">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Team />

      <section className="py-20 bg-forest-950" data-testid="about-cta">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold text-white mb-6">Let’s discuss your requirement.</h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/request-quote" data-testid="about-quote-cta" className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-8 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light">Request a Quote <ArrowRight className="w-4 h-4 ml-2" /></Link>
            <Link to="/contact" data-testid="about-contact-cta" className="inline-flex items-center justify-center rounded-full border border-gold/60 px-8 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
