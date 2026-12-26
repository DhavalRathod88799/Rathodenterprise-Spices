import { useEffect } from 'react';

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

/** Per-route SEO: document title + meta description/keywords for international B2B visibility. */
export const Seo = ({ title, description, keywords }) => {
  useEffect(() => {
    if (title) document.title = title;
    if (description) setMeta('name', 'description', description);
    if (keywords) setMeta('name', 'keywords', keywords);
  }, [title, description, keywords]);
  return null;
};

export default Seo;
