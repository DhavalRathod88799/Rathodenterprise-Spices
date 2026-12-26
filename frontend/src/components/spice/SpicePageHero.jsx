import React from 'react';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

/** Fixed-height hero band used across the spice export pages (deep forest green + gold). */
export const SpicePageHero = ({ overline, title, subtitle, image, imageAlt, children }) => (
  <section className="relative overflow-hidden bg-forest-900" data-testid="spice-page-hero">
    {image && (
      <motion.img
        src={image}
        alt={imageAlt}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease }}
        className="absolute inset-0 w-full h-full object-cover"
      />
    )}
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(180deg, rgba(10,31,19,0.9) 0%, rgba(10,31,19,0.72) 55%, rgba(10,31,19,0.95) 100%)',
      }}
    />
    <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent" />
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-40 pb-24">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="text-gold text-xs font-bold uppercase tracking-[0.28em] mb-5"
      >
        {overline}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease }}
        className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.12] max-w-4xl"
      >
        {title}
      </motion.h1>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease }}
          className="text-forest-100 text-lg leading-relaxed max-w-3xl mt-6"
        >
          {subtitle}
        </motion.p>
      )}
      {children && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease }}
          className="mt-9"
        >
          {children}
        </motion.div>
      )}
    </div>
  </section>
);

/** Section heading in the serif/gold brand language. */
export const SpiceSectionHeader = ({ title, subtitle, light = false, align = 'center' }) => (
  <div
    className={`mb-14 ${align === 'center' ? 'text-center' : 'text-left'}`}
    data-testid="spice-section-header"
  >
    <motion.h2
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease }}
      className={`font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-5 ${light ? 'text-white' : 'text-forest-900'}`}
    >
      {title}
    </motion.h2>
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.15, ease }}
      style={{ originX: align === 'center' ? 0.5 : 0 }}
      className={`h-[3px] w-20 rounded-full bg-gradient-to-r from-gold to-gold-light mb-6 ${align === 'center' ? 'mx-auto' : ''}`}
    />
    {subtitle && (
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5, delay: 0.2, ease }}
        className={`text-lg max-w-3xl leading-relaxed ${align === 'center' ? 'mx-auto' : ''} ${light ? 'text-forest-100' : 'text-forest-700/90'}`}
      >
        {subtitle}
      </motion.p>
    )}
  </div>
);
