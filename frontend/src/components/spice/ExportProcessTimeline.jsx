import { Reveal } from '../motion';
import { SpiceSectionHeader } from './SpicePageHero';

const steps = [
  ['01', 'Buyer Enquiry & Requirements', 'Share products, forms, quantities, packaging, and destination port.'],
  ['02', 'Sourcing & Availability Review', 'We review supply availability across India’s growing belts.'],
  ['03', 'Specification Confirmation', 'Quality expectations and product details are aligned in writing.'],
  ['04', 'Quotation & Commercial Terms', 'Pricing, packaging, and Incoterms (FOB, CIF, CFR) agreed.'],
  ['05', 'Sample Coordination', 'Where required, sample dispatch terms are confirmed case by case.'],
  ['06', 'Order Confirmation', 'Final order scope, quantities, and timelines are locked in.'],
  ['07', 'Quality & Packaging Coordination', 'Packing format, labelling, and inspection discussions coordinated.'],
  ['08', 'Export Documentation', 'Commercial invoice, packing list, COO, and required paperwork prepared.'],
  ['09', 'Logistics & Shipment Coordination', 'Freight liaison for dispatch via major Indian ports.'],
  ['10', 'Dispatch & Buyer Communication', 'Tracking details and shipment updates shared directly with you.'],
];

export const ExportProcessTimeline = () => (
  <section className="py-24 bg-white" data-testid="export-process-section">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SpiceSectionHeader
        title="10-Step Export Workflow"
        subtitle="A transparent path from initial buyer enquiry to shipment dispatch. Individual order requirements, availability, and shipping terms are confirmed during commercial discussions."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {steps.map(([num, title, desc], i) => (
          <Reveal key={num} delay={(i % 5) * 0.05} y={14}>
            <div className="h-full rounded-2xl border border-[#EBE6DC] bg-cream/60 p-5 hover:border-gold/60 hover:bg-white transition-colors duration-300">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-forest-900 text-gold text-xs font-bold mb-3">
                {num}
              </span>
              <h3 className="font-display text-sm font-bold text-forest-900 leading-snug mb-1.5">
                {title}
              </h3>
              <p className="text-xs text-forest-700/80 leading-relaxed">{desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default ExportProcessTimeline;
