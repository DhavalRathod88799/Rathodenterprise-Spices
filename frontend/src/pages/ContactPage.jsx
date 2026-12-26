import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Mail, MapPin, Phone, MessageCircle, Send } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero } from '../components/spice/SpicePageHero';
import { contactInfo } from '../mock';
import { EXPORT_PHONES, EXPORT_WHATSAPP_URL } from '../lib/contact';

const inputCls = 'w-full rounded-xl bg-cream border border-[#D5DECD] px-4 text-forest-900 placeholder:text-forest-700/40 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A] transition-shadow duration-200';
const empty = { name: '', email: '', phone: '', message: '' };

export default function ContactPage() {
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await axios.post('/api/contact', form, { timeout: 25000 });
      if (!res.data || res.data.status !== 'ok') {
        throw new Error('Unexpected server response');
      }
      toast.success('Message sent', { description: 'Thank you. We will get back to you soon.' });
      setForm(empty);
    } catch (err) {
      const d = err.response?.data?.detail;
      toast.error('Could not send message', { description: Array.isArray(d) ? 'Please check your details and try again.' : d || 'Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Seo title="Contact Us | Rathod Enterprise, Indian Spice Exporter, Ahmedabad" description="Contact Rathod Enterprise, Ahmedabad, India, about Indian spice exports. Phone, WhatsApp +91 8200062720, email and address." />
      <SpicePageHero overline="Contact Us" title="Talk to our export desk." subtitle="Reach us by phone, WhatsApp or email, or send a message below. For product quotations, use Request a Quote." image={null} />

      <section className="py-20 bg-cream" data-testid="contact-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={submit} data-testid="contact-form" className="lg:col-span-7 rounded-3xl bg-white border border-[#EBE6DC] p-6 sm:p-10 space-y-5">
            <h2 className="font-serif text-2xl font-bold text-forest-900">Send Us a Message</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <input name="name" required minLength={2} placeholder="Your name" value={form.name} onChange={change} data-testid="contact-name-input" className={`${inputCls} h-12`} />
              <input name="email" type="email" required placeholder="Email address" value={form.email} onChange={change} data-testid="contact-email-input" className={`${inputCls} h-12`} />
            </div>
            <input name="phone" type="tel" required minLength={7} placeholder="Phone / WhatsApp number" value={form.phone} onChange={change} data-testid="contact-phone-input" className={`${inputCls} h-12`} />
            <textarea name="message" required minLength={5} rows={5} placeholder="Your message" value={form.message} onChange={change} data-testid="contact-message-input" className={`${inputCls} py-3`} />
            <button type="submit" disabled={sending} data-testid="contact-submit-btn" className="btn-shine w-full inline-flex items-center justify-center rounded-full bg-gold px-8 py-4 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors disabled:opacity-60">
              <Send className="w-4 h-4 mr-2" />{sending ? 'Sending…' : 'Send Message'}
            </button>
          </form>

          <div className="lg:col-span-5 space-y-4">
            {EXPORT_PHONES.map((p, i) => (
              <a key={p.number} href={`tel:${p.number.replace(/\s/g, '')}`} data-testid={`contact-phone-${i}`} className="flex items-center gap-4 rounded-2xl bg-white border border-[#EBE6DC] p-5 hover:border-gold/60 transition-colors">
                <Phone className="w-6 h-6 text-gold-dark shrink-0" />
                <div><p className="text-xs font-bold uppercase tracking-wider text-forest-700/60">{p.label}</p><p className="text-forest-900 font-semibold">{p.number}</p></div>
              </a>
            ))}
            <a href={`mailto:${contactInfo.email}`} data-testid="contact-email-card" className="flex items-center gap-4 rounded-2xl bg-white border border-[#EBE6DC] p-5 hover:border-gold/60 transition-colors">
              <Mail className="w-6 h-6 text-gold-dark shrink-0" />
              <div><p className="text-xs font-bold uppercase tracking-wider text-forest-700/60">Email</p><p className="text-forest-900 font-semibold break-all">{contactInfo.email}</p></div>
            </a>
            <div className="flex items-start gap-4 rounded-2xl bg-white border border-[#EBE6DC] p-5" data-testid="contact-address-card">
              <MapPin className="w-6 h-6 text-gold-dark shrink-0" />
              <div><p className="text-xs font-bold uppercase tracking-wider text-forest-700/60">Address</p><p className="text-forest-900 text-sm">{contactInfo.address}</p></div>
            </div>
            <a href={EXPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-testid="contact-whatsapp-btn" className="flex items-center justify-center rounded-full bg-forest-800 py-4 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors">
              <MessageCircle className="w-4 h-4 mr-2" />WhatsApp Enquiry
            </a>
            <div className="rounded-2xl overflow-hidden border border-[#EBE6DC] h-56">
              <iframe src={contactInfo.mapUrl} width="100%" height="100%" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Rathod Enterprise location map" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
