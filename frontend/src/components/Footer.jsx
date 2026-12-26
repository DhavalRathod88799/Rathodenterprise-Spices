import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { Wordmark } from './Header';
import { spices } from '../data/spices';
import { contactInfo } from '../mock';
import { EXPORT_PHONES, EXPORT_WHATSAPP_URL } from '../lib/contact';

const company = [
  { label: 'About Us', to: '/about' },
  { label: 'Our Clients', to: '/about#our-clients' },
  { label: 'Our Team', to: '/about#our-team' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Request a Quote', to: '/request-quote' },
];
const trade = [
  { label: 'International Trade', to: '/international-trade' },
  { label: 'Sourcing & Supply', to: '/international-trade#sourcing-supply' },
  { label: 'Quality & Packaging', to: '/international-trade#quality-packaging' },
  { label: 'Export Capabilities', to: '/international-trade#export-capabilities' },
  { label: 'Our Products', to: '/our-products' },
];

const linkCls = 'group inline-flex items-center text-forest-100/70 hover:text-white transition-colors text-sm';
const Bar = () => <span className="h-[2px] w-0 bg-gold mr-0 group-hover:w-4 group-hover:mr-2 transition-[width,margin] duration-300" />;

export const Footer = () => (
  <footer className="relative bg-forest-950 text-white pt-16 pb-10 overflow-hidden" data-testid="site-footer">
    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        <div>
          <Wordmark light />
          <p className="text-forest-100/70 leading-relaxed text-sm mt-5">
            Connecting international buyers with Indian products and suppliers, with
            product-focused sourcing, quality coordination and export support.
          </p>
        </div>
        <div>
          <h4 className="font-serif text-lg font-semibold mb-5">International Trade</h4>
          <ul className="space-y-3">
            {trade.map((l) => (
              <li key={l.label}><Link to={l.to} className={linkCls} data-testid={`footer-trade-${l.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}><Bar />{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-serif text-lg font-semibold mb-5">Indian Spice Exports</h4>
          <ul className="space-y-3">
            {spices.slice(0, 6).map((s) => (
              <li key={s.slug}><Link to={`/spices/${s.slug}`} className={linkCls} data-testid={`footer-spice-${s.slug}`}><Bar />{s.name}</Link></li>
            ))}
          </ul>
          <h4 className="font-serif text-lg font-semibold mt-8 mb-4">Company</h4>
          <ul className="space-y-3">
            {company.map((l) => (
              <li key={l.label}><Link to={l.to} className={linkCls} data-testid={`footer-company-${l.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}><Bar />{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-serif text-lg font-semibold mb-5">Contact</h4>
          <ul className="space-y-4 text-sm text-forest-100/80">
            <li className="flex gap-3"><MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />{contactInfo.address}</li>
            <li className="flex gap-3"><Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" /><a href={`mailto:${contactInfo.email}`} className="hover:text-white break-all">{contactInfo.email}</a></li>
            {EXPORT_PHONES.map((p) => (
              <li key={p.number} className="flex gap-3"><Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" /><a href={`tel:${p.number.replace(/\s/g, '')}`} className="hover:text-white">{p.number}</a></li>
            ))}
          </ul>
          <a href={EXPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp" className="mt-6 inline-flex items-center rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-forest-900 hover:bg-gold-light transition-colors">
            <MessageCircle className="w-4 h-4 mr-2" />WhatsApp Enquiry
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 pt-8 text-center">
        <p className="text-forest-100/60 text-sm">© {new Date().getFullYear()} Rathod Enterprise · International Import &amp; Export · Ahmedabad, Gujarat, India</p>
      </div>
    </div>
  </footer>
);
