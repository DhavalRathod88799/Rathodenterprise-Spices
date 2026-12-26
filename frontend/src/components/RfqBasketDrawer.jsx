import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useRfqBasket } from '../context/RfqBasketContext';

export const RfqBasketDrawer = () => {
  const { items, isOpen, setIsOpen, removeItem, updateItem, clearBasket } = useRfqBasket();
  const navigate = useNavigate();

  const proceedToRfq = () => {
    setIsOpen(false);
    navigate('/request-quote?basket=1&type=request_quote');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[60] bg-forest-950/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            data-testid="rfq-basket-drawer"
            className="fixed top-0 right-0 bottom-0 z-[70] w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EBE6DC] bg-forest-950 text-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-gold" />
                <h2 className="font-serif text-xl font-bold">RFQ Basket ({items.length})</h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close RFQ basket"
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <ShoppingBag className="w-10 h-10 text-forest-700/30 mx-auto mb-3" />
                  <p className="font-bold text-forest-900 mb-1">Your RFQ basket is empty</p>
                  <p className="text-sm text-forest-700/70">
                    Add multiple spices from our catalogue to submit one consolidated export quotation request.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.slug}
                    className="rounded-2xl border border-[#EBE6DC] bg-cream/60 p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[#EBE6DC] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-forest-900 text-sm truncate">{item.name}</p>
                        <p className="text-[11px] text-forest-700/60 mt-0.5">Indian spice export enquiry</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.slug)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/60 mb-1">
                          Form
                        </label>
                        <select
                          value={item.form}
                          onChange={(e) => updateItem(item.slug, { form: e.target.value })}
                          className="w-full h-9 rounded-lg bg-white border border-[#D5DECD] px-2.5 text-xs text-forest-900"
                        >
                          {item.forms.map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                          <option value="To be discussed">To be discussed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-forest-700/60 mb-1">
                          Est. Qty
                        </label>
                        <input
                          type="text"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.slug, { quantity: e.target.value })}
                          placeholder="e.g. 5 MT"
                          className="w-full h-9 rounded-lg bg-white border border-[#D5DECD] px-2.5 text-xs text-forest-900"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-[#EBE6DC] bg-cream space-y-2.5">
                <button
                  onClick={proceedToRfq}
                  data-testid="rfq-basket-proceed"
                  className="btn-shine w-full inline-flex items-center justify-center rounded-full bg-forest-800 px-6 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors"
                >
                  Proceed to Consolidated RFQ <ArrowRight className="w-4 h-4 ml-2" />
                </button>
                <button
                  onClick={clearBasket}
                  className="w-full py-2 text-xs font-semibold text-forest-700/70 hover:text-red-700 transition-colors"
                >
                  Clear basket
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
