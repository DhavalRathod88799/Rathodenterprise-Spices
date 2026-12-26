import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, LogOut, RefreshCw, CheckCircle2, RotateCcw, Mail, Phone, ChevronDown } from 'lucide-react';
import { Seo } from '../components/Seo';
import { PRODUCT_OPTIONS, ENQUIRY_TYPES } from '../data/spices';

const TOKEN_KEY = 're_admin_token';
const productName = (v) => PRODUCT_OPTIONS.find((o) => o.value === v)?.label || v;
const typeLabel = (v) => ENQUIRY_TYPES.find((t) => t.value === v)?.label || v;
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

/** Private enquiry inbox for the owner. Password-protected; hidden from search engines. */
export default function AdminEnquiriesPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [filter, setFilter] = useState('new');
  const [data, setData] = useState({ items: [], counts: { all: 0, new: 0, handled: 0 } });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
    return () => meta.remove();
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
  }, []);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/admin/enquiries?status=${filter}`, { headers: { Authorization: `Bearer ${token}` } });
      setData(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        toast.error('Session expired, please sign in again');
      } else {
        toast.error('Could not load enquiries', { description: err.response?.data?.detail });
      }
    } finally {
      setLoading(false);
    }
  }, [token, filter, logout]);

  useEffect(() => {
    load();
  }, [load]);

  const login = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await axios.post('/api/admin/login', { password });
      sessionStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setPassword('');
    } catch (err) {
      setLoginError(err.response?.data?.detail || 'Sign in failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const setStatus = async (ref, status) => {
    try {
      await axios.patch(`/api/admin/enquiries/${ref}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(status === 'handled' ? `${ref} marked as handled` : `${ref} moved back to new`);
      load();
    } catch (err) {
      toast.error('Update failed', { description: err.response?.data?.detail });
    }
  };

  if (!token) {
    return (
      <section className="min-h-screen bg-forest-900 pt-40 pb-24 px-4" data-testid="admin-login-page">
        <Seo title="Enquiry Inbox | Rathod Enterprise" />
        <form onSubmit={login} className="max-w-sm mx-auto rounded-3xl bg-white p-8 shadow-2xl" data-testid="admin-login-form">
          <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-700 mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-forest-900 mb-1">Enquiry Inbox</h1>
          <p className="text-sm text-forest-700/70 mb-6">Private area. Enter the admin password.</p>
          <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-forest-800 mb-2">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-testid="admin-password-input"
            className="w-full h-12 rounded-xl bg-cream border border-[#D5DECD] px-4 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
          />
          {loginError && <p className="mt-2 text-xs font-semibold text-red-700" role="alert" data-testid="admin-login-error">{loginError}</p>}
          <button type="submit" disabled={loggingIn || !password} data-testid="admin-login-button" className="mt-6 w-full rounded-full bg-forest-800 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors disabled:opacity-60">
            {loggingIn ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-cream pt-32 pb-24" data-testid="admin-inbox-page">
      <Seo title="Enquiry Inbox | Rathod Enterprise" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold text-forest-900">Buyer Enquiry Inbox</h1>
            <p className="text-sm text-forest-700/70 mt-1">International Import &amp; Export enquiries</p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} data-testid="admin-refresh-button" className="inline-flex items-center rounded-full border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button onClick={logout} data-testid="admin-logout-button" className="inline-flex items-center rounded-full bg-forest-900 px-4 py-2 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900">
              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6" role="tablist">
          {[['new', 'New'], ['handled', 'Handled'], ['all', 'All']].map(([v, l]) => (
            <button
              key={v}
              role="tab"
              aria-selected={filter === v}
              onClick={() => setFilter(v)}
              data-testid={`admin-filter-${v}`}
              className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${filter === v ? 'bg-forest-900 text-gold' : 'bg-white border border-[#D5DECD] text-forest-800 hover:border-gold'}`}
            >
              {l} <span className="ml-1 opacity-70">({data.counts[v] ?? 0})</span>
            </button>
          ))}
        </div>

        {data.items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#EBE6DC] p-12 text-center text-forest-700/70" data-testid="admin-empty-state">
            {loading ? 'Loading…' : 'No enquiries in this view.'}
          </div>
        ) : (
          <ul className="space-y-3" data-testid="admin-enquiry-list">
            {data.items.map((e) => {
              const expanded = open === e.reference_id;
              return (
                <li key={e.reference_id} className="rounded-2xl bg-white border border-[#EBE6DC] overflow-hidden" data-testid={`admin-enquiry-${e.reference_id}`}>
                  <button onClick={() => setOpen(expanded ? null : e.reference_id)} className="w-full text-left p-5 flex flex-col md:flex-row md:items-center gap-3 hover:bg-cream/60 transition-colors" data-testid={`admin-enquiry-toggle-${e.reference_id}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-[11px] font-bold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${e.status === 'handled' ? 'bg-green-50 text-green-700' : 'bg-gold/20 text-gold-dark'}`}>{e.status}</span>
                        <span className="text-[11px] font-bold text-forest-700/60">{e.reference_id}</span>
                        <span className="text-[11px] text-forest-700/60">· {typeLabel(e.enquiryType)}</span>
                      </div>
                      <p className="font-bold text-forest-900 truncate">{e.companyName} <span className="font-normal text-forest-700/70">· {e.buyerName}, {e.country}</span></p>
                      <p className="text-sm text-forest-700/80 truncate">{e.products.map(productName).join(', ')}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-forest-700/60">
                      {fmtDate(e.created_at)}
                      <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {expanded && (
                    <div className="border-t border-[#EBE6DC] p-5 bg-cream/40" data-testid={`admin-enquiry-details-${e.reference_id}`}>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm mb-5">
                        {[
                          ['Quantity', e.estimatedQuantity],
                          ['Packaging', e.preferredPackaging],
                          ['Destination port', e.destinationPort],
                          ['Email notification', e.email_status || '-'],
                          ['Specifications', e.qualitySpecifications || '-'],
                          ['Message', e.additionalRequirements || '-'],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-forest-700/60">{k}</dt>
                            <dd className="text-forest-900 whitespace-pre-wrap break-words">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="flex flex-wrap gap-2">
                        <a href={`mailto:${e.businessEmail}?subject=${encodeURIComponent(`Your enquiry ${e.reference_id} – Rathod Enterprise`)}`} className="inline-flex items-center rounded-full border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
                          <Mail className="w-3.5 h-3.5 mr-1.5" /> {e.businessEmail}
                        </a>
                        <a href={`https://wa.me/${e.contactNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
                          <Phone className="w-3.5 h-3.5 mr-1.5" /> {e.contactNumber}
                        </a>
                        {e.status === 'handled' ? (
                          <button onClick={() => setStatus(e.reference_id, 'new')} data-testid={`admin-reopen-${e.reference_id}`} className="inline-flex items-center rounded-full bg-white border border-[#D5DECD] px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Move back to New
                          </button>
                        ) : (
                          <button onClick={() => setStatus(e.reference_id, 'handled')} data-testid={`admin-mark-handled-${e.reference_id}`} className="inline-flex items-center rounded-full bg-forest-800 px-4 py-2 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Mark as Handled
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
