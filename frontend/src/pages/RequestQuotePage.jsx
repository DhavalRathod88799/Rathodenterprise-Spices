import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Mail,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { SpicePageHero } from '../components/spice/SpicePageHero';
import { ENQUIRY_TYPES, PACKAGING_OPTIONS, PRODUCT_OPTIONS, spices } from '../data/spices';
import { EXPORT_WHATSAPP_URL, EXPORT_EMAIL, EXPORT_PHONES } from '../lib/contact';
import { Reveal } from '../components/motion';
import { useRfqBasket } from '../context/RfqBasketContext';

const enquirySchema = z.object({
  enquiryType: z.enum(['request_quote', 'product_samples', 'whatsapp', 'general']),
  buyerName: z.string().trim().min(2, 'Please enter your full name').max(120),
  companyName: z.string().trim().min(2, 'Please enter your company name').max(150),
  businessEmail: z.string().trim().email('Enter a valid business email'),
  country: z.string().trim().min(2, 'Country is required').max(80),
  contactNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s\-()]{6,23}$/, 'Enter a valid contact number with country code'),
  products: z.array(z.string()).min(1, 'Select at least one spice product'),
  estimatedQuantity: z.string().trim().min(1, 'Please indicate an estimated quantity').max(120),
  preferredPackaging: z.string().trim().min(2, 'Select a preferred packaging option').max(120),
  qualitySpecifications: z.string().trim().max(3000, 'Maximum 3,000 characters allowed').optional().or(z.literal('')),
  destinationPort: z.string().trim().min(2, 'Destination port is required').max(120),
  additionalRequirements: z.string().trim().max(3000, 'Maximum 3,000 characters allowed').optional().or(z.literal('')),
  productForm: z.string().trim().max(60),
  sampleRequired: z.boolean(),
  targetMarket: z.string().trim().max(200),
  website: z.string().max(0, 'Spam detected'),
});

const inputCls =
  'w-full h-12 rounded-xl bg-cream border border-[#D5DECD] px-4 text-forest-900 placeholder:text-forest-700/40 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A] focus:border-transparent transition-shadow duration-200';
const errorCls = 'mt-1.5 text-xs font-semibold text-red-700';
const labelCls = 'block text-xs font-bold uppercase tracking-wider text-forest-800 mb-2';

const FieldError = ({ message, testId }) =>
  message ? (
    <p className={errorCls} role="alert" data-testid={testId}>
      {message}
    </p>
  ) : null;

export default function RequestQuotePage() {
  const [searchParams] = useSearchParams();
  const { items: basketItems, clearBasket } = useRfqBasket();
  const fromBasket = searchParams.get('basket') === '1' && basketItems.length > 0;
  const basketSummary = fromBasket
    ? basketItems.map((i) => `${i.name} (Form: ${i.form}${i.quantity ? `, Qty: ${i.quantity}` : ''})`).join('\n')
    : '';
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      enquiryType: ENQUIRY_TYPES.some((t) => t.value === searchParams.get('type'))
        ? searchParams.get('type')
        : 'request_quote',
      buyerName: '',
      companyName: '',
      businessEmail: '',
      country: '',
      contactNumber: '',
      products: fromBasket
        ? basketItems.map((i) => i.slug)
        : PRODUCT_OPTIONS.some((o) => o.value === searchParams.get('product'))
          ? [searchParams.get('product')]
          : [],
      estimatedQuantity: fromBasket ? basketItems.map((i) => `${i.name}: ${i.quantity || 'TBD'}`).join(', ').slice(0, 115) : '',
      preferredPackaging: '',
      qualitySpecifications: '',
      destinationPort: '',
      additionalRequirements: basketSummary,
      productForm: '',
      sampleRequired: false,
      targetMarket: '',
      website: '',
    },
  });

  const enquiryType = watch('enquiryType');
  const selectedProducts = watch('products');

  const onSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/export-enquiries', { ...values, submissionId }, { timeout: 25000 });
      if (!response.data || typeof response.data !== 'object' || !response.data.reference_id) {
        throw new Error('Unexpected server response');
      }
      setSubmitSuccess(response.data);
      if (fromBasket) clearBasket();
      toast.success('Enquiry received!', {
        description: `Reference ${response.data.reference_id} — our export desk will respond to your business email.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Enquiry submission failed:', error);
      const rawDetail = error.response?.data?.detail;
      let detail = 'Submission failed. Please check your connection and try again.';
      if (error.response?.status === 429) {
        detail = 'Too many enquiries from your network. Please try again later or reach us on WhatsApp.';
      } else if (typeof rawDetail === 'string' && rawDetail.trim()) {
        detail = rawDetail;
      } else if (Array.isArray(rawDetail) && rawDetail.length > 0) {
        const firstMsg = rawDetail.map((d) => (typeof d?.msg === 'string' ? d.msg : null)).filter(Boolean)[0];
        detail = firstMsg || 'Please check your details and try again.';
      }
      toast.error('Could not submit enquiry', { description: detail });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitSuccess(null);
    setSubmissionId(
      typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    );
    reset({
      enquiryType: 'request_quote',
      buyerName: '',
      companyName: '',
      businessEmail: '',
      country: '',
      contactNumber: '',
      products: [],
      estimatedQuantity: '',
      preferredPackaging: '',
      qualitySpecifications: '',
      destinationPort: '',
      additionalRequirements: '',
      productForm: '',
      sampleRequired: false,
      targetMarket: '',
      website: '',
    });
  };

  const buildWhatsAppUrl = () => {
    const names = (selectedProducts || [])
      .map((v) => PRODUCT_OPTIONS.find((o) => o.value === v)?.label)
      .filter(Boolean)
      .join(', ');
    const text = `Hello Rathod Enterprise, I would like to enquire about Indian spice exports.${
      names ? ` Interested in: ${names}.` : ''
    }`;
    return `https://wa.me/918200062720?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      <Seo
        title="Request a Quote | Bulk Indian Spices Enquiry — Rathod Enterprise"
        description="Request a quote or product samples for bulk Indian spices — cumin, coriander, turmeric, red chilli, black pepper, cardamom. International buyer enquiry desk, Rathod Enterprise, India."
        keywords="Bulk Indian Spices, Indian Spice Exporter quote, spice quotation India, Indian cumin seeds supplier, request spice samples, spice export from India"
      />

      <SpicePageHero
        overline="Request a Quote"
        title="Tell Us Your Requirement"
        subtitle="Share your products, quantity, packaging and destination — our export desk responds to every serious business enquiry."
        image={null}
      />

      <section className="py-20 bg-cream min-h-screen" data-testid="request-quote-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form panel */}
          <div className="lg:col-span-7">
            {submitSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                data-testid="quote-success-panel"
                className="rounded-3xl bg-white border border-[#EBE6DC] shadow-[0_30px_60px_-25px_rgba(10,31,19,0.25)] p-10 text-center"
              >
                <div className="inline-flex w-20 h-20 items-center justify-center rounded-full bg-green-50 text-green-600 mb-6">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="font-serif text-3xl font-bold text-forest-900 mb-3">
                  Enquiry received — thank you!
                </h2>
                <p className="text-forest-700/90 leading-relaxed max-w-md mx-auto">
                  Your {ENQUIRY_TYPES.find((t) => t.value === submitSuccess.enquiryType)?.label.toLowerCase()} has
                  been recorded with reference{' '}
                  <span className="font-bold text-forest-900" data-testid="quote-success-reference">
                    {submitSuccess.reference_id}
                  </span>
                  . Our export desk will respond to your business email within one to two working
                  days.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="quote-success-whatsapp-btn"
                    className="btn-shine inline-flex items-center justify-center rounded-full bg-forest-800 px-7 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Continue on WhatsApp
                  </a>
                  <button
                    onClick={resetForm}
                    data-testid="quote-success-another-btn"
                    className="inline-flex items-center justify-center rounded-full border border-forest-800/30 px-7 py-3.5 text-sm font-bold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                data-testid="quote-form"
                className="rounded-3xl bg-white border border-[#EBE6DC] shadow-[0_30px_60px_-25px_rgba(10,31,19,0.18)] p-6 sm:p-10 space-y-6"
              >
                {/* Enquiry type */}
                <div>
                  <span className={labelCls}>Enquiry Type</span>
                  <Controller
                    control={control}
                    name="enquiryType"
                    render={({ field }) => (
                      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Enquiry type">
                        {ENQUIRY_TYPES.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            role="radio"
                            aria-checked={field.value === t.value}
                            data-testid={`enquiry-type-${t.value}`}
                            onClick={() => field.onChange(t.value)}
                            className={`rounded-xl border px-4 py-3 text-left text-sm font-bold transition-all duration-200 ${
                              field.value === t.value
                                ? 'bg-forest-900 border-forest-900 text-gold shadow-md'
                                : 'bg-cream border-[#D5DECD] text-forest-800 hover:border-gold'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    )}
                  />
                  <p className="mt-2 text-xs text-forest-700/60">
                    {ENQUIRY_TYPES.find((t) => t.value === enquiryType)?.hint}
                  </p>
                </div>

                {/* Buyer details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="buyerName" className={labelCls}>Customer Name *</label>
                    <input id="buyerName" data-testid="quote-buyer-name" className={inputCls} placeholder="Your full name" {...register('buyerName')} />
                    <FieldError message={errors.buyerName?.message} testId="quote-buyer-name-error" />
                  </div>
                  <div>
                    <label htmlFor="companyName" className={labelCls}>Company Name *</label>
                    <input id="companyName" data-testid="quote-company-name" className={inputCls} placeholder="Your company" {...register('companyName')} />
                    <FieldError message={errors.companyName?.message} testId="quote-company-name-error" />
                  </div>
                  <div>
                    <label htmlFor="businessEmail" className={labelCls}>Email Address *</label>
                    <input id="businessEmail" type="email" data-testid="quote-business-email" className={inputCls} placeholder="name@company.com" {...register('businessEmail')} />
                    <FieldError message={errors.businessEmail?.message} testId="quote-business-email-error" />
                  </div>
                  <div>
                    <label htmlFor="country" className={labelCls}>Country *</label>
                    <input id="country" data-testid="quote-country" className={inputCls} placeholder="e.g. United Arab Emirates" {...register('country')} />
                    <FieldError message={errors.country?.message} testId="quote-country-error" />
                  </div>
                  <div>
                    <label htmlFor="contactNumber" className={labelCls}>Phone / WhatsApp Number *</label>
                    <input id="contactNumber" type="tel" data-testid="quote-contact-number" className={inputCls} placeholder="+971 50 123 4567" {...register('contactNumber')} />
                    <FieldError message={errors.contactNumber?.message} testId="quote-contact-number-error" />
                  </div>
                  <div>
                    <label htmlFor="estimatedQuantity" className={labelCls}>Required Quantity *</label>
                    <input id="estimatedQuantity" data-testid="quote-quantity" className={inputCls} placeholder="e.g. 1 x 20ft FCL" {...register('estimatedQuantity')} />
                    <FieldError message={errors.estimatedQuantity?.message} testId="quote-quantity-error" />
                  </div>
                </div>

                {/* Products multi-select */}
                <div>
                  <span className={labelCls}>Required Spice Products *</span>
                  <Controller
                    control={control}
                    name="products"
                    render={({ field }) => (
                      <div className="flex flex-wrap gap-2" data-testid="quote-products-group">
                        {PRODUCT_OPTIONS.map((option) => {
                          const selected = field.value.includes(option.value);
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={selected}
                              data-testid={`quote-product-option-${option.value}`}
                              onClick={() =>
                                field.onChange(
                                  selected
                                    ? field.value.filter((v) => v !== option.value)
                                    : [...field.value, option.value],
                                )
                              }
                              className={`rounded-full border px-4 py-2 text-xs font-bold transition-all duration-200 ${
                                selected
                                  ? 'bg-gold border-gold text-forest-900 shadow-sm'
                                  : 'bg-white border-[#D5DECD] text-forest-800 hover:border-gold'
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  />
                  <FieldError message={errors.products?.message} testId="quote-products-error" />
                </div>

                {/* Packaging + destination */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="preferredPackaging" className={labelCls}>Packaging Preference *</label>
                    <Controller
                      control={control}
                      name="preferredPackaging"
                      render={({ field }) => (
                        <div className="relative">
                          <select
                            id="preferredPackaging"
                            data-testid="quote-packaging"
                            value={field.value}
                            onChange={field.onChange}
                            className={`${inputCls} appearance-none pr-10 ${field.value ? '' : 'text-forest-700/40'}`}
                          >
                            <option value="" disabled>Select packaging</option>
                            {PACKAGING_OPTIONS.map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-forest-700/50 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      )}
                    />
                    <FieldError message={errors.preferredPackaging?.message} testId="quote-packaging-error" />
                  </div>
                  <div>
                    <label htmlFor="destinationPort" className={labelCls}>Destination Port *</label>
                    <input id="destinationPort" data-testid="quote-destination-port" className={inputCls} placeholder="e.g. Jebel Ali, UAE" {...register('destinationPort')} />
                    <FieldError message={errors.destinationPort?.message} testId="quote-destination-port-error" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="productForm" className={labelCls}>Product Form</label>
                    <select id="productForm" data-testid="quote-product-form" className={inputCls} {...register('productForm')}>
                      <option value="">To be discussed</option>
                      <option>Whole</option>
                      <option>Ground / Powder</option>
                      <option>Crushed</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="targetMarket" className={labelCls}>Target Market / Intended Use</label>
                    <input
                      id="targetMarket"
                      data-testid="quote-target-market"
                      maxLength={200}
                      className={inputCls}
                      placeholder="e.g. UK wholesale"
                      {...register('targetMarket')}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-forest-800 cursor-pointer">
                  <input type="checkbox" data-testid="quote-sample-required" {...register('sampleRequired')} className="rounded border-[#D5DECD]" />
                  I would like to discuss samples
                </label>

                <div>
                  <label htmlFor="qualitySpecifications" className={labelCls}>Additional Specifications</label>
                  <textarea
                    id="qualitySpecifications"
                    data-testid="quote-quality-specs"
                    rows={3}
                    maxLength={3000}
                    className="w-full rounded-xl bg-cream border border-[#D5DECD] px-4 py-3 text-forest-900 placeholder:text-forest-700/40 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A] focus:border-transparent transition-shadow duration-200"
                    placeholder="Grading, form, cleanliness or other quality expectations (optional)"
                    {...register('qualitySpecifications')}
                  />
                  <FieldError message={errors.qualitySpecifications?.message} testId="quote-quality-specs-error" />
                </div>

                <div>
                  <label htmlFor="additionalRequirements" className={labelCls}>Message</label>
                  <textarea
                    id="additionalRequirements"
                    data-testid="quote-additional-requirements"
                    rows={3}
                    maxLength={3000}
                    className="w-full rounded-xl bg-cream border border-[#D5DECD] px-4 py-3 text-forest-900 placeholder:text-forest-700/40 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A] focus:border-transparent transition-shadow duration-200"
                    placeholder="Labelling, private label, shipment timing — anything else we should know (optional)"
                    {...register('additionalRequirements')}
                  />
                  <FieldError message={errors.additionalRequirements?.message} testId="quote-additional-requirements-error" />
                </div>

                {/* Honeypot — hidden from humans */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="quote-submit-button"
                  className="btn-shine w-full inline-flex items-center justify-center rounded-full bg-gold px-8 py-4 text-sm font-bold text-forest-900 hover:bg-gold-light transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    'Submitting…'
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      {enquiryType === 'product_samples'
                        ? 'Request Product Samples'
                        : enquiryType === 'whatsapp'
                          ? 'Submit & Continue on WhatsApp'
                          : enquiryType === 'general'
                            ? 'Send Export Enquiry'
                            : 'Request a Quote'}
                    </>
                  )}
                </button>
                <p className="text-xs text-forest-700/60 text-center">
                  Your details are used only to respond to this enquiry and are stored securely.
                </p>
              </form>
            )}
          </div>

          {/* Export desk panel */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="rounded-3xl bg-forest-900 border border-forest-800 p-8 lg:p-10" data-testid="export-desk-panel">
                <h2 className="font-serif text-2xl lg:text-3xl font-bold text-white mb-6">
                  The Rathod Enterprise Export Desk
                </h2>
                <div className="space-y-4 mb-8">
                  <a href={`mailto:${EXPORT_EMAIL}`} className="flex items-center gap-4 rounded-xl bg-white/[0.06] border border-white/10 p-4 hover:border-gold/50 transition-colors duration-300" data-testid="desk-email-card">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-gold/15 text-gold flex items-center justify-center"><Mail className="w-5 h-5" /></div>
                    <div>
                      <p className="text-xs text-forest-100/70 uppercase tracking-wider font-bold">Business Email</p>
                      <p className="text-sm text-cream break-all">{EXPORT_EMAIL}</p>
                    </div>
                  </a>
                  {EXPORT_PHONES.map((p, i) => (
                    <a key={p.number} href={`tel:${p.number.replace(/\s/g, '')}`} className="flex items-center gap-4 rounded-xl bg-white/[0.06] border border-white/10 p-4 hover:border-gold/50 transition-colors duration-300" data-testid={`desk-phone-card-${i}`}>
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-gold/15 text-gold flex items-center justify-center"><Phone className="w-5 h-5" /></div>
                      <div>
                        <p className="text-xs text-forest-100/70 uppercase tracking-wider font-bold">{p.label}</p>
                        <p className="text-sm text-cream">{p.number}</p>
                      </div>
                    </a>
                  ))}
                  <a href={EXPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-xl bg-white/[0.06] border border-white/10 p-4 hover:border-gold/50 transition-colors duration-300" data-testid="desk-whatsapp-card">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-gold/15 text-gold flex items-center justify-center"><MessageCircle className="w-5 h-5" /></div>
                    <div>
                      <p className="text-xs text-forest-100/70 uppercase tracking-wider font-bold">WhatsApp</p>
                      <p className="text-sm text-cream">{EXPORT_PHONES[0].number}, chat with our export desk</p>
                    </div>
                  </a>
                </div>

                <h3 className="font-display text-sm font-bold text-gold uppercase tracking-wider mb-4">
                  What Happens Next
                </h3>
                <ol className="space-y-4">
                  {[
                    'We review your requirement and respond to your business email within 1–2 working days.',
                    'We discuss product specifications, share samples where useful, and agree quality expectations.',
                    'You receive a coordinated quotation with packaging, trade terms and shipment options.',
                  ].map((step, i) => (
                    <li key={i} className="flex gap-3.5 text-sm text-forest-100/90 leading-relaxed">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-gold text-forest-900 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>

                <div className="mt-8 rounded-xl border border-gold/30 bg-gold/5 p-4 flex gap-3">
                  <ShieldCheck className="w-5 h-5 text-gold shrink-0" />
                  <p className="text-xs text-forest-100/85 leading-relaxed">
                    We coordinate sourcing, quality discussions and export documentation honestly —
                    we never quote prices, grades, stock or certifications before verifying them
                    with our supply partners.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-3xl bg-white border border-[#EBE6DC] p-8" data-testid="desk-links-card">
                <h3 className="font-serif text-xl font-bold text-forest-900 mb-4">Popular Products</h3>
                <div className="flex flex-wrap gap-2">
                  {spices.slice(0, 5).map((s) => (
                    <Link
                      key={s.slug}
                      to={`/spices/${s.slug}`}
                      className="rounded-full border border-[#D5DECD] px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold hover:text-gold-dark transition-colors duration-300"
                    >
                      {s.name}
                    </Link>
                  ))}
                  <Link
                    to="/our-products"
                    className="rounded-full bg-forest-800 px-4 py-2 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors duration-300 inline-flex items-center"
                  >
                    All Spices
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                </div>
                <div className="mt-6 flex items-center gap-2 text-xs text-forest-700/70">
                  <BadgeCheck className="w-4 h-4 text-gold-dark" />
                  Samples dispatched worldwide by international courier.
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
