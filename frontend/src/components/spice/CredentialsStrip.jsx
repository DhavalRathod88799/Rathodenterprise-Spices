import { ShieldCheck, Landmark, BadgeCheck } from 'lucide-react';
import { Reveal } from '../motion';

export const credentials = [
  {
    Icon: ShieldCheck,
    badge: 'FSSAI Approved',
    org: 'Food Safety & Standards Authority of India',
    text: 'Registered in compliance with Indian food safety and hygiene standards for spice handling and exports.',
  },
  {
    Icon: Landmark,
    badge: 'DGFT Approved',
    org: 'Directorate General of Foreign Trade',
    text: 'Authorised under India’s Ministry of Commerce & Industry to conduct international import and export trade.',
  },
  {
    Icon: BadgeCheck,
    badge: 'Govt. Verified IEC',
    org: 'Import Export Code',
    text: 'Government-verified Import Export Code holder for transparent cross-border customs and documentation.',
  },
];

export const CredentialsStrip = ({ dark = false }) => (
  <section
    data-testid="credentials-strip"
    className={`py-14 ${dark ? 'bg-forest-900 border-y border-white/10' : 'bg-forest-950 border-y border-gold/20'}`}
  >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <p className="text-gold text-[11px] font-bold uppercase tracking-[0.28em]">
          Registered &amp; Compliant Indian Exporter
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2">
          Verified Government Approvals
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {credentials.map(({ Icon, badge, org, text }, i) => (
          <Reveal key={badge} delay={i * 0.08} y={14}>
            <div
              data-testid={`credential-card-${i}`}
              className="h-full rounded-2xl bg-white/[0.05] border border-gold/30 p-6 flex items-start gap-4 hover:bg-white/[0.08] hover:border-gold/60 transition-colors duration-300"
            >
              <div className="w-12 h-12 shrink-0 rounded-xl bg-gold/15 text-gold flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-white">{badge}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold mt-0.5">{org}</p>
                <p className="text-xs text-forest-100/80 leading-relaxed mt-2">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default CredentialsStrip;
