import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero } from '../components/spice/SpicePageHero';
import { Reveal } from '../components/motion';

const guides = [
  {
    id: 'sourcing-from-india',
    category: 'Sourcing Guide',
    title: 'How to Source Spices from India',
    summary: 'Understanding growing regions, crop seasonality, and how an on-ground sourcing partner streamlines procurement.',
    points: [
      'Identify the exact botanical spice, form (whole, crushed, or ground powder), and target application.',
      'Share estimated volume, packaging format, and destination port so sourcing options can be matched accurately.',
      'Confirm quality parameters, lab test requirements, and sample evaluation steps prior to contracting.',
    ],
  },
  {
    id: 'bulk-enquiries',
    category: 'Commercial Process',
    title: 'How Bulk Spice Enquiries Work',
    summary: 'From initial requirement discussion to agreed quotation terms and dispatch coordination.',
    points: [
      'Every enquiry is reviewed individually based on current availability and your destination market rules.',
      'Trade terms (such as FOB, CIF, or CFR), packaging, and documentation are agreed in writing before order confirmation.',
      'Pricing and lead times are quoted per enquiry — never generic one-size-fits-all lists.',
    ],
  },
  {
    id: 'specifying-requirements',
    category: 'Quality & Specs',
    title: 'How Buyers Specify Product Requirements',
    summary: 'Key details to include when defining your quality and packaging specifications.',
    points: [
      'State desired form (whole seed, fingers, flakes, or milled mesh size) and cleanliness expectations.',
      'Note any moisture, colour, aroma, or testing parameters required by your importing country or end customers.',
      'Buyer-entered specifications are reviewed carefully and confirmed in writing before supply.',
    ],
  },
  {
    id: 'forms-and-packaging',
    category: 'Packaging',
    title: 'Product Forms & Export Packaging Formats',
    summary: 'Choosing between whole and ground formats and coordinating bulk, wholesale, or custom packaging.',
    points: [
      'Whole spices generally retain aroma longer during transit and can be processed further at destination.',
      'Common packaging options coordinated with buyers include PP bags, jute sacks, cartons, vacuum packs, and custom labelling enquiries.',
      'Exact net weights, palletisation, and minimum order quantities are confirmed with each quotation.',
    ],
  },
  {
    id: 'sample-process',
    category: 'Sampling',
    title: 'Understanding the Sample Request Process',
    summary: 'How sample evaluation helps buyers verify product character before confirming bulk orders.',
    points: [
      'Request samples via our Request a Quote form by ticking the sample discussion checkbox.',
      'Share your destination country, required specifications, and expected order volume.',
      'Sample availability, courier charges, and dispatch terms are confirmed case by case before sending.',
    ],
  },
  {
    id: 'export-documentation',
    category: 'Documentation',
    title: 'Export Documentation Overview',
    summary: 'Standard paperwork coordinated through authorised channels for cross-border spice shipments.',
    points: [
      'Common commercial documents include the commercial invoice, packing list, bill of lading, and Certificate of Origin.',
      'Phytosanitary certificates and third-party lab reports are coordinated where required and available through authorised partners.',
      'Share your destination country’s import checklist early so required documents are confirmed before shipment.',
    ],
  },
  {
    id: 'preparing-rfq',
    category: 'Procurement Tips',
    title: 'How to Prepare a Strong RFQ',
    summary: 'A checklist that helps you receive faster, more accurate export quotations.',
    points: [
      'Select all the spices you need directly in our Request a Quote form to send one consolidated enquiry.',
      'Include product names, preferred forms, estimated quantity, packaging type, destination country, and port.',
      'Attach or note any specific documentation, labelling, or shipment timing requirements.',
    ],
  },
];

export default function KnowledgeCentrePage() {
  return (
    <>
      <Seo
        title="Export Knowledge Centre | Sourcing Indian Spices — Rathod Enterprise"
        description="Practical guides for international B2B spice buyers: sourcing from India, bulk enquiries, product specifications, packaging, samples, RFQs, and export documentation."
      />
      <SpicePageHero
        overline="Export Knowledge Centre"
        title="Practical Guides for International Spice Buyers."
        subtitle="Honest, straightforward reference guides on sourcing authentic Indian spices, preparing RFQs, and coordinating export documentation."
        image={null}
      />

      <section className="py-20 bg-cream" data-testid="knowledge-centre-page">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {guides.map((guide, i) => (
            <Reveal key={guide.id} delay={(i % 3) * 0.05} y={14}>
              <article
                id={guide.id}
                className="rounded-3xl bg-white border border-[#EBE6DC] p-7 sm:p-9 shadow-[0_8px_24px_-12px_rgba(10,31,19,0.08)]"
              >
                <div className="flex items-center gap-2 text-gold-dark text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <BookOpen className="w-4 h-4" />
                  {guide.category}
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 mb-2">
                  {guide.title}
                </h2>
                <p className="text-forest-700/85 text-sm sm:text-base leading-relaxed mb-5">
                  {guide.summary}
                </p>
                <ul className="space-y-2.5 text-sm text-forest-800">
                  {guide.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}

          <div className="rounded-3xl bg-forest-950 text-white p-8 sm:p-10 text-center mt-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-3">Ready to discuss your requirement?</h2>
            <p className="text-forest-100/80 text-sm mb-6 max-w-xl mx-auto">
              Use our consolidated RFQ form or download the Rathod Enterprise Company Profile PDF to share with your procurement team.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link
                to="/request-quote"
                className="btn-shine inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors"
              >
                Request a Quote <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <a
                href="/Rathod-Enterprise-Company-Profile.pdf"
                download
                className="inline-flex items-center justify-center rounded-full border border-gold/60 px-7 py-3.5 text-sm font-bold text-gold hover:bg-gold hover:text-forest-900 transition-colors"
              >
                Download Company Profile (PDF)
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
