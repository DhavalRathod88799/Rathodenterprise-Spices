import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { Wordmark } from './Header';
import { spices } from '../data/spices';
import { contactInfo } from '../mock';
import { EXPORT_PHONES, EXPORT_WHATSAPP_URL } from '../lib/contact';

const company = [
  { label: 'About Us', to: '/about' },
  { label: 'Knowledge Centre', to: '/knowledge-centre' },
  { label: 'Buyer FAQ', to: '/faq' },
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

const headingCls = 'font-serif text-base font-semibold tracking-wide text-white mb-4 pb-2 border-b border-white/10';
const linkCls = 'group inline-flex items-center text-forest-100/75 hover:text-gold transition-colors text-sm leading-snug';
const Bar = () => <span className="h-[2px] w-0 bg-gold mr-0 group-hover:w-3 group-hover:mr-2 transition-[width,margin] duration-300" />;

export const Footer = () => (
  <footer className="relative bg-forest-950 text-white pt-16 pb-10 overflow-hidden" data-testid="site-footer">
    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10 pb-12">
        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-3">
          <Wordmark light />
          <p className="text-forest-100/70 leading-relaxed text-sm mt-5 max-w-xs">
            Connecting international buyers with Indian products and suppliers, with
            product-focused sourcing, quality coordination and export support.
          </p>
          <a
            href={EXPORT_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-whatsapp"
            className="mt-6 inline-flex items-center rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-forest-900 hover:bg-gold-light transition-colors"
          >
            <MessageCircle className="w-4 h-4 mr-2" />WhatsApp Enquiry
          </a>
          <div className="mt-5 flex flex-wrap gap-1.5" data-testid="footer-credentials">
            {['FSSAI Approved', 'DGFT Approved', 'Govt. Verified IEC'].map((label) => (
              <span
                key={label}
                className="inline-flex items-center rounded-full border border-gold/40 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* International Trade */}
        <div className="lg:col-span-2">
          <h4 className={headingCls}>International Trade</h4>
          <ul className="space-y-2.5">
            {trade.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkCls} data-testid={`footer-trade-${l.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
                  <Bar />{l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Indian Spice Exports */}
        <div className="lg:col-span-2">
          <h4 className={headingCls}>Spice Exports</h4>
          <ul className="space-y-2.5">
            {spices.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link to={`/spices/${s.slug}`} className={linkCls} data-testid={`footer-spice-${s.slug}`}>
                  <Bar />{s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company (dedicated balanced column) */}
        <div className="lg:col-span-2">
          <h4 className={headingCls}>Company</h4>
          <ul className="space-y-2.5">
            {company.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkCls} data-testid={`footer-company-${l.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
                  <Bar />{l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="sm:col-span-2 lg:col-span-3">
          <h4 className={headingCls}>Contact</h4>
          <ul className="space-y-3.5 text-sm text-forest-100/80">
            <li className="flex gap-3">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span className="leading-relaxed">{contactInfo.address}</span>
            </li>
            <li className="flex gap-3">
              <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <a href={`mailto:${contactInfo.email}`} className="hover:text-gold transition-colors break-all">{contactInfo.email}</a>
            </li>
            {EXPORT_PHONES.map((p) => (
              <li key={p.number} className="flex gap-3">
                <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <a href={`tel:${p.number.replace(/\s/g, '')}`} className="hover:text-gold transition-colors">{p.number}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-forest-100/60">
        <p>© {new Date().getFullYear()} Rathod Enterprise · International Import &amp; Export · Ahmedabad, Gujarat, India</p>
        <div className="flex items-center gap-4">
          <Link to="/our-products" className="hover:text-gold transition-colors">Products</Link>
          <span className="text-white/20">·</span>
          <Link to="/contact" className="hover:text-gold transition-colors">Contact</Link>
          <span className="text-white/20">·</span>
          <Link to="/request-quote" className="hover:text-gold transition-colors">Request a Quote</Link>
        </div>
      </div>
    </div>
  </footer>
);
