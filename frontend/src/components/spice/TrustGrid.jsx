import React from 'react';
import {
  Sprout,
  SlidersHorizontal,
  FileCheck2,
  Users,
  Send,
  Package,
  FileText,
  Ship,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SpiceSectionHeader } from './SpicePageHero';

/**
 * Global Buyer Trust — presented strictly as sourcing & export *services*
 * (no unverified capability or certification claims).
 */
const modules = [
  {
    Icon: Sprout,
    title: 'Indian Spice Sourcing',
    text: 'Procurement coordination across India’s principal spice-growing belts — from mandi networks to farm-level supply chains.',
  },
  {
    Icon: SlidersHorizontal,
    title: 'Product Specification Coordination',
    text: 'Form, grading and quality parameters discussed with you and aligned with the supplying facility before contracting.',
  },
  {
    Icon: FileCheck2,
    title: 'Quality Documentation',
    text: 'Coordination of quality-related documentation — such as Certificate of Origin, phytosanitary inspection and analysis certificates — through authorised channels.',
  },
  {
    Icon: Users,
    title: 'Buyer-Specific Requirements',
    text: 'Requirements of packers, processors, wholesalers and retailers are handled case by case — no one-size-fits-all.',
  },
  {
    Icon: Send,
    title: 'Sample Evaluation',
    text: 'Product samples dispatched by international courier so you can evaluate quality before confirming your order.',
  },
  {
    Icon: Package,
    title: 'Bulk Packaging Options',
    text: 'Buyer-preferred packaging formats discussed and coordinated — PP bags, jute sacks, cartons, vacuum packs and private-label needs.',
  },
  {
    Icon: FileText,
    title: 'Export Documentation Coordination',
    text: 'Commercial invoice, packing list, bill of lading and Certificate of Origin paperwork coordinated with shipment partners.',
  },
  {
    Icon: Ship,
    title: 'Shipment Coordination',
    text: 'Liaison with freight partners for shipments from India’s major ports, with terms (FOB, CIF, CFR) agreed with you in advance.',
  },
];

export const TrustGrid = ({ light = false }) => (
  <div>
    <SpiceSectionHeader
      title="Your Sourcing & Export Partner"
      subtitle="What we coordinate for every international buyer — clearly defined services, honest communication, no unverified claims."
      light={light}
    />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {modules.map(({ Icon, title, text }, i) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: (i % 4) * 0.07, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -5 }}
          data-testid={`trust-module-${i}`}
          className={`group rounded-2xl border p-6 transition-[box-shadow,border-color,background-color] duration-300 ${
            light
              ? 'bg-white/[0.06] border-white/10 hover:border-gold/50'
              : 'bg-white border-[#EBE6DC] hover:border-gold/60 hover:shadow-[0_18px_40px_-16px_rgba(10,31,19,0.2)]'
          }`}
        >
          <div
            className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-5 transition-transform duration-300 group-hover:scale-110 ${
              light ? 'bg-gold/15 text-gold' : 'bg-forest-50 text-forest-600 group-hover:bg-gold group-hover:text-forest-900'
            }`}
          >
            <Icon className="w-6 h-6" />
          </div>
          <h3 className={`font-display text-base font-bold mb-2 ${light ? 'text-white' : 'text-forest-900'}`}>
            {title}
          </h3>
          <p className={`text-sm leading-relaxed ${light ? 'text-forest-100/85' : 'text-forest-700/80'}`}>
            {text}
          </p>
        </motion.div>
      ))}
    </div>
  </div>
);

export default TrustGrid;
