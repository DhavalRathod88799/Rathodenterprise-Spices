import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { SpicePageHero } from '../components/spice/SpicePageHero';

const faqs = [
  ['Which spices can you source?', 'Cumin, coriander, fennel, turmeric, red chilli, black pepper, green cardamom, fenugreek and mustard seeds. Ask us about others; availability is confirmed per enquiry.'],
  ['Can I specify my own quality requirements?', 'Yes. Send your specifications with your enquiry. What can be met is confirmed in writing before an order.'],
  ['Are samples available?', 'Ask in your enquiry. Availability, cost and courier terms are confirmed case by case.'],
  ['What packaging can be discussed?', 'Bags, cartons, vacuum packs or private-label formats. Options, weights and minimum quantities depend on the product and are confirmed with the quotation.'],
  ['Which destinations do you serve?', 'Tell us your destination country and port. We will confirm whether shipment can be arranged.'],
  ['What documentation is available?', 'Requirements differ by product and market. Tell us which documents or laboratory tests you need, and we will confirm which can be provided before you order.'],
  ['How do I request a quotation?', 'Use the Request a Quote form, WhatsApp or email.'],
];

export default function FaqPage() {
  return (
    <>
      <Seo
        title="Buyer FAQ & Export Documentation | Rathod Enterprise"
        description="Answers for international buyers on spice sourcing, samples, packaging, documentation and quotations."
      />
      <SpicePageHero
        overline="Buyer Support"
        title="Questions & Documentation"
        subtitle="What to expect when you source spices through us."
        image={null}
      />
      <section className="py-20 bg-cream" data-testid="faq-page">
        <div className="max-w-3xl mx-auto px-4 space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="rounded-2xl bg-white border border-[#EBE6DC] p-5 group">
              <summary className="font-bold text-forest-900 cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{q}</span>
                <span className="text-gold-dark text-lg leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-forest-700/90 leading-relaxed">{a}</p>
            </details>
          ))}
          <div className="pt-4">
            <Link
              to="/request-quote"
              data-testid="faq-quote-cta"
              className="btn-shine inline-block rounded-full bg-gold px-8 py-4 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
