import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Reveal } from '../motion';

/**
 * Spice product card — image, name, short description, whole/powder options,
 * Product Enquiry + Request a Quote buttons.
 */
export const SpiceCard = ({ spice, index = 0 }) => (
  <Reveal delay={(index % 3) * 0.08} y={24}>
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      data-testid={`spice-card-${spice.slug}`}
      className="group h-full flex flex-col bg-white rounded-2xl border border-[#EBE6DC] overflow-hidden shadow-[0_4px_20px_-2px_rgba(10,31,19,0.06)] hover:shadow-[0_24px_50px_-16px_rgba(10,31,19,0.22)] hover:border-gold/50 transition-[box-shadow,border-color] duration-300"
    >
      <Link to={`/spices/${spice.slug}`} className="block relative h-52 overflow-hidden" aria-label={`View ${spice.name} details`}>
        <img
          src={spice.image}
          alt={spice.alt}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </Link>

      <div className="flex flex-col flex-1 p-6">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {spice.forms.map((f) => (
            <span
              key={f}
              className="text-[11px] uppercase tracking-wide font-semibold text-forest-600 bg-forest-50 border border-forest-100 rounded-full px-2.5 py-1"
            >
              {f}
            </span>
          ))}
        </div>
        <h3 className="font-serif text-2xl font-bold text-forest-900 leading-snug">
          {spice.name}
        </h3>
        <p className="text-xs italic text-clay mt-1 mb-3">
          {spice.hindiName} · {spice.botanical}
        </p>
        <p className="text-sm text-forest-700/85 leading-relaxed flex-1">{spice.short}</p>

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <Link
            to={`/request-quote?product=${spice.slug}&type=request_quote`}
            data-testid={`spice-quote-${spice.slug}`}
            className="btn-shine inline-flex items-center justify-center rounded-full bg-forest-800 px-4 py-2.5 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300 text-center"
          >
            Request a Quote
          </Link>
          <Link
            to={`/request-quote?product=${spice.slug}&type=general`}
            data-testid={`spice-enquiry-${spice.slug}`}
            className="inline-flex items-center justify-center rounded-full border border-forest-800/30 px-4 py-2.5 text-xs font-bold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300 text-center"
          >
            Product Enquiry
          </Link>
        </div>
      </div>
    </motion.article>
  </Reveal>
);

export default SpiceCard;
