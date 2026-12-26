import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

const STORAGE_KEY = 're_rfq_basket';
const RfqBasketContext = createContext(null);

export const RfqBasketProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addItem = (spice, form = '', quantity = '') => {
    setItems((prev) => {
      if (prev.some((i) => i.slug === spice.slug)) {
        toast.info(`${spice.name} is already in your RFQ basket`);
        return prev;
      }
      toast.success(`Added ${spice.name} to RFQ basket`);
      return [
        ...prev,
        {
          slug: spice.slug,
          name: spice.name,
          image: spice.image,
          forms: spice.forms || ['Whole', 'Ground Powder'],
          form: form || spice.forms?.[0] || 'To be discussed',
          quantity: quantity || '',
        },
      ];
    });
  };

  const removeItem = (slug) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  };

  const updateItem = (slug, patch) => {
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, ...patch } : i)));
  };

  const clearBasket = () => setItems([]);

  const hasItem = (slug) => items.some((i) => i.slug === slug);

  return (
    <RfqBasketContext.Provider
      value={{ items, isOpen, setIsOpen, addItem, removeItem, updateItem, clearBasket, hasItem }}
    >
      {children}
    </RfqBasketContext.Provider>
  );
};

export const useRfqBasket = () => {
  const ctx = useContext(RfqBasketContext);
  if (!ctx) throw new Error('useRfqBasket must be used inside RfqBasketProvider');
  return ctx;
};
