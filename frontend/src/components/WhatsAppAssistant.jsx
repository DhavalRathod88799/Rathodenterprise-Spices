import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';
import { spices } from '../data/spices';
import { EXPORT_WHATSAPP_NUMBER } from '../lib/contact';

export const WhatsAppAssistant = () => {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [country, setCountry] = useState('');
  const [specs, setSpecs] = useState('');

  const sendWhatsApp = (e) => {
    e.preventDefault();
    const lines = [
      'Hello Rathod Enterprise, I would like to enquire about Indian spice exports.',
      product && `Product: ${product}`,
      quantity && `Estimated Quantity: ${quantity}`,
      country && `Destination Country: ${country}`,
      specs && `Requirements / Specs: ${specs}`,
    ].filter(Boolean);
    const url = `https://wa.me/${EXPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.form
            onSubmit={sendWhatsApp}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            data-testid="whatsapp-assistant-panel"
            className="mb-3 w-80 sm:w-96 rounded-2xl bg-white border border-[#EBE6DC] shadow-2xl overflow-hidden"
          >
            <div className="bg-forest-950 px-5 py-4 flex items-center justify-between text-white">
              <div>
                <p className="font-serif font-bold text-base">WhatsApp Buyer Assistant</p>
                <p className="text-[11px] text-gold">+91 8200062720 · Export Desk</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close WhatsApp assistant" className="p-1 hover:bg-white/10 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/70 mb-1">Product</label>
                <select
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="w-full h-10 rounded-lg bg-cream border border-[#D5DECD] px-3 text-xs text-forest-900"
                >
                  <option value="">General Export Enquiry</option>
                  {spices.map((s) => (
                    <option key={s.slug} value={s.name}>{s.name}</option>
                  ))}
                  <option value="Multiple Spices">Multiple Spices</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/70 mb-1">Quantity</label>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 5 MT"
                    className="w-full h-10 rounded-lg bg-cream border border-[#D5DECD] px-3 text-xs text-forest-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/70 mb-1">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. UAE / UK"
                    className="w-full h-10 rounded-lg bg-cream border border-[#D5DECD] px-3 text-xs text-forest-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/70 mb-1">Specifications (Optional)</label>
                <textarea
                  rows={2}
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder="Form, packaging, destination port..."
                  className="w-full rounded-lg bg-cream border border-[#D5DECD] px-3 py-2 text-xs text-forest-900"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center rounded-full bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#166534] transition-colors"
              >
                <Send className="w-3.5 h-3.5 mr-2" /> Continue to WhatsApp
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        data-testid="whatsapp-assistant-toggle"
        aria-label="Open WhatsApp buyer assistant"
        className="inline-flex items-center gap-2 rounded-full bg-[#15803d] text-white px-5 py-3.5 shadow-[0_12px_30px_rgba(21,128,61,0.4)] hover:bg-[#166534] transition-transform hover:scale-105 text-sm font-bold"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp Desk</span>
      </button>
    </div>
  );
};
