import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Lock,
  LogOut,
  RefreshCw,
  CheckCircle2,
  RotateCcw,
  Mail,
  Phone,
  ChevronDown,
  Search,
  Download,
  Trash2,
  Save,
  BarChart3,
  MessageSquare,
  Inbox,
  Globe,
  Package,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { PRODUCT_OPTIONS, ENQUIRY_TYPES } from '../data/spices';

const TOKEN_KEY = 're_admin_token';
const USER_KEY = 're_admin_user';
const productName = (v) => PRODUCT_OPTIONS.find((o) => o.value === v)?.label || v;
const typeLabel = (v) => ENQUIRY_TYPES.find((t) => t.value === v)?.label || v;
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

/** Private Owner Dashboard (Python FastAPI + MongoDB). Hidden from search engines. */
export default function AdminEnquiriesPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [adminUser, setAdminUser] = useState(() => sessionStorage.getItem(USER_KEY) || 'admin');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('enquiries'); // 'enquiries' | 'contacts'
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [data, setData] = useState({ items: [], counts: { all: 0, new: 0, handled: 0 } });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [openId, setOpenId] = useState(null);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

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

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setToken('');
    setStats(null);
    setData({ items: [], counts: { all: 0, new: 0, handled: 0 } });
  }, []);

  const authHeaders = useCallback(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const loadStats = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get('/api/admin/stats', { headers: authHeaders() });
      setStats(res.data);
    } catch {
      // handled by main loader if 401
    }
  }, [token, authHeaders]);

  const loadList = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const endpoint = tab === 'enquiries' ? '/api/admin/enquiries' : '/api/admin/contacts';
      const params = new URLSearchParams({ status: filter });
      if (debouncedSearch) params.set('q', debouncedSearch);
      const res = await axios.get(`${endpoint}?${params.toString()}`, { headers: authHeaders() });
      setData(res.data);
      const drafts = {};
      for (const item of res.data.items || []) {
        const key = tab === 'enquiries' ? item.reference_id : item.id;
        drafts[key] = item.owner_note || '';
      }
      setNoteDrafts(drafts);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        toast.error('Session expired, please sign in again');
      } else {
        toast.error('Could not load records', { description: err.response?.data?.detail });
      }
    } finally {
      setLoading(false);
    }
  }, [token, tab, filter, debouncedSearch, authHeaders, logout]);

  const refreshAll = useCallback(() => {
    loadList();
    loadStats();
  }, [loadList, loadStats]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const login = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await axios.post('/api/admin/login', { username: username.trim() || 'admin', password });
      sessionStorage.setItem(TOKEN_KEY, res.data.token);
      sessionStorage.setItem(USER_KEY, res.data.username || username.trim() || 'admin');
      setToken(res.data.token);
      setAdminUser(res.data.username || username.trim() || 'admin');
      setPassword('');
    } catch (err) {
      setLoginError(err.response?.data?.detail || 'Sign in failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const setStatus = async (id, status) => {
    try {
      const base = tab === 'enquiries' ? '/api/admin/enquiries' : '/api/admin/contacts';
      await axios.patch(`${base}/${id}`, { status }, { headers: authHeaders() });
      toast.success(status === 'handled' ? 'Marked as handled' : 'Moved back to new');
      refreshAll();
    } catch (err) {
      toast.error('Update failed', { description: err.response?.data?.detail });
    }
  };

  const saveNote = async (id) => {
    setSavingNoteId(id);
    try {
      const base = tab === 'enquiries' ? '/api/admin/enquiries' : '/api/admin/contacts';
      await axios.patch(`${base}/${id}`, { owner_note: noteDrafts[id] ?? '' }, { headers: authHeaders() });
      toast.success('Private note saved');
      loadList();
    } catch (err) {
      toast.error('Could not save note', { description: err.response?.data?.detail });
    } finally {
      setSavingNoteId(null);
    }
  };

  const deleteItem = async (id) => {
    try {
      const base = tab === 'enquiries' ? '/api/admin/enquiries' : '/api/admin/contacts';
      await axios.delete(`${base}/${id}`, { headers: authHeaders() });
      toast.success('Entry deleted');
      setConfirmDeleteId(null);
      if (openId === id) setOpenId(null);
      refreshAll();
    } catch (err) {
      toast.error('Delete failed', { description: err.response?.data?.detail });
    }
  };

  const downloadCsv = async () => {
    setExporting(true);
    try {
      const res = await axios.get(`/api/admin/export.csv?kind=${tab}`, {
        headers: authHeaders(),
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = tab === 'enquiries' ? 'rathod-enterprise-enquiries.csv' : 'rathod-enterprise-contacts.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV downloaded');
    } catch (err) {
      toast.error('CSV export failed', { description: err.response?.data?.detail });
    } finally {
      setExporting(false);
    }
  };

  if (!token) {
    return (
      <section className="min-h-screen bg-forest-900 pt-36 pb-24 px-4" data-testid="admin-login-page">
        <Seo title="Owner Dashboard | Rathod Enterprise" />
        <form onSubmit={login} className="max-w-sm mx-auto rounded-3xl bg-white p-8 shadow-2xl" data-testid="admin-login-form">
          <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-forest-50 text-forest-700 mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-forest-900 mb-1">Owner Dashboard</h1>
          <p className="text-sm text-forest-700/70 mb-6">Private area. Sign in with your owner credentials.</p>

          <label htmlFor="admin-username" className="block text-xs font-bold uppercase tracking-wider text-forest-800 mb-1.5">Username</label>
          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            data-testid="admin-username-input"
            className="w-full h-12 rounded-xl bg-cream border border-[#D5DECD] px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
          />

          <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-forest-800 mb-1.5">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-testid="admin-password-input"
            className="w-full h-12 rounded-xl bg-cream border border-[#D5DECD] px-4 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
          />

          {loginError && <p className="mt-2.5 text-xs font-semibold text-red-700" role="alert" data-testid="admin-login-error">{loginError}</p>}

          <button
            type="submit"
            disabled={loggingIn || !password || !username.trim()}
            data-testid="admin-login-button"
            className="mt-6 w-full rounded-full bg-forest-800 py-3.5 text-sm font-bold text-cream hover:bg-gold hover:text-forest-900 transition-colors disabled:opacity-60"
          >
            {loggingIn ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="mt-4 text-[11px] text-center text-forest-700/60">Secured by Python FastAPI · Default username: <code>admin</code></p>
        </form>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-cream pt-28 pb-24" data-testid="admin-inbox-page">
      <Seo title="Owner Dashboard | Rathod Enterprise" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold text-forest-900">Owner Dashboard</h1>
            <p className="text-sm text-forest-700/70 mt-1">Signed in as <strong>{adminUser}</strong> · Private Rathod Enterprise portal</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={downloadCsv} disabled={exporting} className="inline-flex items-center rounded-full bg-white border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold disabled:opacity-60">
              <Download className="w-3.5 h-3.5 mr-1.5" /> {exporting ? 'Exporting…' : 'Export CSV'}
            </button>
            <button onClick={refreshAll} data-testid="admin-refresh-button" className="inline-flex items-center rounded-full bg-white border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button onClick={logout} data-testid="admin-logout-button" className="inline-flex items-center rounded-full bg-forest-900 px-4 py-2 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900">
              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        {stats && (
          <div className="mb-6 space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Total Quotes', value: stats.enquiries.total, sub: `${stats.enquiries.handled} handled`, icon: Inbox },
                { label: 'New Quotes', value: stats.enquiries.new, sub: 'Awaiting reply', icon: BarChart3, highlight: true },
                { label: 'Quotes This Month', value: stats.enquiries.this_month, sub: 'Current UTC month', icon: Package },
                { label: 'Contact Messages', value: stats.contacts.total, sub: `${stats.contacts.new} new`, icon: MessageSquare },
              ].map((card) => (
                <div key={card.label} className={`rounded-2xl p-4 border ${card.highlight ? 'bg-forest-900 text-white border-forest-900' : 'bg-white text-forest-900 border-[#EBE6DC]'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${card.highlight ? 'text-gold' : 'text-forest-700/60'}`}>{card.label}</span>
                    <card.icon className={`w-4 h-4 ${card.highlight ? 'text-gold' : 'text-forest-700/50'}`} />
                  </div>
                  <p className="font-serif text-3xl font-bold">{card.value}</p>
                  <p className={`text-xs mt-0.5 ${card.highlight ? 'text-forest-100/70' : 'text-forest-700/60'}`}>{card.sub}</p>
                </div>
              ))}
            </div>

            {(stats.top_products.length > 0 || stats.top_countries.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white border border-[#EBE6DC] p-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-forest-700/60 flex items-center gap-1.5 mb-2.5">
                    <Package className="w-3.5 h-3.5 text-gold-dark" /> Top Requested Products
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {stats.top_products.map((p) => (
                      <span key={p.name} className="inline-flex items-center rounded-full bg-cream border border-[#EBE6DC] px-3 py-1 text-xs font-semibold text-forest-900">
                        {productName(p.name)} <span className="ml-1.5 text-gold-dark font-bold">{p.count}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-white border border-[#EBE6DC] p-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-forest-700/60 flex items-center gap-1.5 mb-2.5">
                    <Globe className="w-3.5 h-3.5 text-gold-dark" /> Top Buyer Countries
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {stats.top_countries.map((c) => (
                      <span key={c.name} className="inline-flex items-center rounded-full bg-cream border border-[#EBE6DC] px-3 py-1 text-xs font-semibold text-forest-900">
                        {c.name} <span className="ml-1.5 text-gold-dark font-bold">{c.count}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 mb-4 border-b border-[#EBE6DC] pb-3">
          <button
            onClick={() => { setTab('enquiries'); setOpenId(null); setConfirmDeleteId(null); }}
            className={`inline-flex items-center rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${tab === 'enquiries' ? 'bg-forest-900 text-gold' : 'bg-white border border-[#D5DECD] text-forest-800 hover:border-gold'}`}
          >
            <Inbox className="w-4 h-4 mr-2" /> Quote Enquiries {stats ? `(${stats.enquiries.total})` : ''}
          </button>
          <button
            onClick={() => { setTab('contacts'); setOpenId(null); setConfirmDeleteId(null); }}
            className={`inline-flex items-center rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${tab === 'contacts' ? 'bg-forest-900 text-gold' : 'bg-white border border-[#D5DECD] text-forest-800 hover:border-gold'}`}
          >
            <MessageSquare className="w-4 h-4 mr-2" /> Contact Messages {stats ? `(${stats.contacts.total})` : ''}
          </button>
        </div>

        {/* Status Filters + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap gap-2" role="tablist">
            {[['all', 'All'], ['new', 'New'], ['handled', 'Handled']].map(([v, l]) => (
              <button
                key={v}
                role="tab"
                aria-selected={filter === v}
                onClick={() => setFilter(v)}
                data-testid={`admin-filter-${v}`}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${filter === v ? 'bg-gold text-forest-900' : 'bg-white border border-[#D5DECD] text-forest-800 hover:border-gold'}`}
              >
                {l} <span className="ml-1 opacity-75">({data.counts[v] ?? 0})</span>
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-forest-700/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === 'enquiries' ? 'Search company, name, country, ref…' : 'Search name, email, message…'}
              className="w-full h-10 rounded-full bg-white border border-[#D5DECD] pl-10 pr-4 text-sm text-forest-900 placeholder:text-forest-700/45 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
            />
          </div>
        </div>

        {/* List */}
        {data.items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#EBE6DC] p-12 text-center text-forest-700/70" data-testid="admin-empty-state">
            {loading ? 'Loading…' : `No ${tab === 'enquiries' ? 'enquiries' : 'contact messages'} match this view.`}
          </div>
        ) : (
          <ul className="space-y-3" data-testid="admin-enquiry-list">
            {data.items.map((item) => {
              const id = tab === 'enquiries' ? item.reference_id : item.id;
              const expanded = openId === id;
              const isHandled = item.status === 'handled';
              return (
                <li key={id} className="rounded-2xl bg-white border border-[#EBE6DC] overflow-hidden" data-testid={`admin-enquiry-${id}`}>
                  <button
                    onClick={() => { setOpenId(expanded ? null : id); setConfirmDeleteId(null); }}
                    className="w-full text-left p-5 flex flex-col md:flex-row md:items-center gap-3 hover:bg-cream/60 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-[11px] font-bold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${isHandled ? 'bg-green-50 text-green-700' : 'bg-gold/20 text-gold-dark'}`}>
                          {item.status || 'new'}
                        </span>
                        {tab === 'enquiries' ? (
                          <>
                            <span className="text-[11px] font-bold text-forest-700/60">{item.reference_id}</span>
                            <span className="text-[11px] text-forest-700/60">· {typeLabel(item.enquiryType)}</span>
                          </>
                        ) : (
                          <span className="text-[11px] text-forest-700/60">Contact Us Form</span>
                        )}
                        {item.owner_note && (
                          <span className="text-[10px] font-bold rounded-full bg-forest-50 text-forest-800 px-2 py-0.5">Has note</span>
                        )}
                      </div>
                      {tab === 'enquiries' ? (
                        <>
                          <p className="font-bold text-forest-900 truncate">
                            {item.companyName} <span className="font-normal text-forest-700/70">· {item.buyerName}, {item.country}</span>
                          </p>
                          <p className="text-sm text-forest-700/80 truncate">{(item.products || []).map(productName).join(', ')}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-bold text-forest-900 truncate">
                            {item.name} <span className="font-normal text-forest-700/70">· {item.email}</span>
                          </p>
                          <p className="text-sm text-forest-700/80 truncate">{item.message}</p>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-forest-700/60 shrink-0">
                      {fmtDate(item.created_at)}
                      <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-[#EBE6DC] p-5 bg-cream/40 space-y-5">
                      {tab === 'enquiries' ? (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                          {[
                            ['Quantity', item.estimatedQuantity],
                            ['Packaging', item.preferredPackaging],
                            ['Destination port', item.destinationPort],
                            ['Product form', item.productForm || '-'],
                            ['Sample required', item.sampleRequired ? 'Yes' : 'No'],
                            ['Target market / use', item.targetMarket || '-'],
                            ['Email notification', item.email_status || '-'],
                            ['Specifications', item.qualitySpecifications || '-'],
                            ['Message', item.additionalRequirements || '-'],
                          ].map(([k, v]) => (
                            <div key={k}>
                              <dt className="text-[11px] font-bold uppercase tracking-wider text-forest-700/60">{k}</dt>
                              <dd className="text-forest-900 whitespace-pre-wrap break-words">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                          <div>
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-forest-700/60">Email notification</dt>
                            <dd className="text-forest-900">{item.email_status || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-forest-700/60">Phone</dt>
                            <dd className="text-forest-900">{item.phone || '-'}</dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-forest-700/60">Message</dt>
                            <dd className="text-forest-900 whitespace-pre-wrap break-words">{item.message}</dd>
                          </div>
                        </dl>
                      )}

                      {/* Private Owner Note */}
                      <div className="rounded-xl bg-white border border-[#EBE6DC] p-3.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-forest-700/60 mb-1.5">
                          Private Owner Note (visible only to you)
                        </label>
                        <textarea
                          rows={2}
                          value={noteDrafts[id] ?? ''}
                          onChange={(e) => setNoteDrafts({ ...noteDrafts, [id]: e.target.value })}
                          placeholder="e.g. Quoted $2,450/MT CIF Jebel Ali, follow up on Monday…"
                          className="w-full rounded-lg bg-cream border border-[#D5DECD] px-3 py-2 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-[#0D5C3A]"
                        />
                        <div className="mt-2 flex justify-end">
                          <button
                            onClick={() => saveNote(id)}
                            disabled={savingNoteId === id}
                            className="inline-flex items-center rounded-full bg-forest-800 px-3.5 py-1.5 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900 disabled:opacity-60"
                          >
                            <Save className="w-3.5 h-3.5 mr-1.5" /> {savingNoteId === id ? 'Saving…' : 'Save Note'}
                          </button>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`mailto:${tab === 'enquiries' ? item.businessEmail : item.email}?subject=${encodeURIComponent(
                              tab === 'enquiries' ? `Your enquiry ${item.reference_id} – Rathod Enterprise` : 'Reply from Rathod Enterprise'
                            )}`}
                            className="inline-flex items-center rounded-full bg-white border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold"
                          >
                            <Mail className="w-3.5 h-3.5 mr-1.5" /> {tab === 'enquiries' ? item.businessEmail : item.email}
                          </a>
                          {(tab === 'enquiries' ? item.contactNumber : item.phone) && (
                            <a
                              href={`https://wa.me/${(tab === 'enquiries' ? item.contactNumber : item.phone).replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-full bg-white border border-forest-800/30 px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold"
                            >
                              <Phone className="w-3.5 h-3.5 mr-1.5" /> {tab === 'enquiries' ? item.contactNumber : item.phone}
                            </a>
                          )}
                          {isHandled ? (
                            <button onClick={() => setStatus(id, 'new')} className="inline-flex items-center rounded-full bg-white border border-[#D5DECD] px-4 py-2 text-xs font-bold text-forest-800 hover:border-gold">
                              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Move back to New
                            </button>
                          ) : (
                            <button onClick={() => setStatus(id, 'handled')} className="inline-flex items-center rounded-full bg-forest-800 px-4 py-2 text-xs font-bold text-cream hover:bg-gold hover:text-forest-900">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Mark as Handled
                            </button>
                          )}
                        </div>

                        {confirmDeleteId === id ? (
                          <div className="flex items-center gap-2">
                            <button onClick={() => deleteItem(id)} className="inline-flex items-center rounded-full bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700">
                              Confirm Delete
                            </button>
                            <button onClick={() => setConfirmDeleteId(null)} className="inline-flex items-center rounded-full bg-white border border-[#D5DECD] px-3.5 py-2 text-xs font-bold text-forest-800">
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDeleteId(id)} className="inline-flex items-center rounded-full border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50">
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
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
