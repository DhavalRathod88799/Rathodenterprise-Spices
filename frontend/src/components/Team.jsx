import { Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { team } from '../mock';
import { stagger, fadeUp } from './motion';
import { SpiceSectionHeader } from './spice/SpicePageHero';

export const Team = () => (
  <section id="our-team" className="py-24 bg-cream" data-testid="team-section">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SpiceSectionHeader title="Our Team" subtitle="The people you will deal with at Rathod Enterprise." />
      <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto">
        {team.map((m, i) => (
          <motion.div key={m.name} variants={fadeUp} data-testid={`team-card-${i}`} className="rounded-3xl bg-white border border-[#EBE6DC] p-8 text-center hover:border-gold/60 hover:shadow-[0_24px_50px_-20px_rgba(10,31,19,0.25)] transition-[box-shadow,border-color] duration-300">
            <img src={m.image} alt={m.name} className="w-24 h-24 rounded-full mx-auto mb-5 ring-4 ring-gold/20" />
            <h3 className="font-serif text-2xl font-bold text-forest-900">{m.name}</h3>
            <p className="text-gold-dark font-semibold text-sm mt-1 mb-5">{m.role}</p>
            <a href={`tel:${m.phone.replace(/\s/g, '')}`} data-testid={`team-call-${i}`} className="inline-flex items-center justify-center w-full rounded-full border border-forest-800/30 py-2.5 text-sm font-semibold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300">
              <Phone className="w-4 h-4 mr-2" />{m.phone}
            </a>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);
