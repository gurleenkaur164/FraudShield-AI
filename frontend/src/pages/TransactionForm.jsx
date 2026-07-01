import { useState } from 'react';
import { predictTransaction } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { ScanSearch, AlertTriangle, ShieldCheck, ShieldAlert, Loader2 } from 'lucide-react';

const MERCHANT_CATEGORIES = ['electronics', 'grocery', 'travel', 'entertainment', 'food', 'fashion', 'health', 'gaming', 'jewelry', 'crypto'];
const COUNTRIES = ['US', 'UK', 'IN', 'NG', 'BR', 'RU', 'CN', 'DE', 'JP', 'FR'];
const DEVICE_TYPES = ['mobile', 'desktop', 'tablet'];
const BROWSERS = ['chrome', 'firefox', 'safari', 'edge', 'opera'];
const OS_OPTIONS = ['windows', 'macos', 'linux', 'android', 'ios'];
const PAYMENT_METHODS = ['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'crypto'];

const DEFAULT_FORM = {
  amount: 1000,
  merchant_category: 'electronics',
  country: 'US',
  city: 'New York',
  time_of_day: 14,
  device_type: 'desktop',
  browser: 'chrome',
  os: 'windows',
  payment_method: 'credit_card',
  ip_address: '192.168.1.1',
  is_new_device: false,
  previous_fraud_history: false,
  num_transactions_today: 1,
};

const inputClass =
  'w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300';
const labelClass = 'block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider';
const sectionTitle = 'text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2';

export default function TransactionForm() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await predictTransaction(form);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analyze Transaction</h1>
        <p className="text-sm text-slate-400 mt-1">
          Enter transaction details to get a real-time fraud risk assessment
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 space-y-6"
        >
          {/* Transaction Details */}
          <div>
            <h3 className={sectionTitle}>
              <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <ScanSearch className="w-3.5 h-3.5 text-blue-400" />
              </div>
              Transaction Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Amount ($)</label>
                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  className={inputClass}
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className={labelClass}>Merchant Category</label>
                <select
                  name="merchant_category"
                  value={form.merchant_category}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {MERCHANT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Payment Method</label>
                <select
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700/50" />

          {/* Location */}
          <div>
            <h3 className={sectionTitle}>
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <span className="text-emerald-400 text-xs">📍</span>
              </div>
              Location
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Country</label>
                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>City</label>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter city"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700/50" />

          {/* Device Info */}
          <div>
            <h3 className={sectionTitle}>
              <div className="w-6 h-6 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <span className="text-violet-400 text-xs">💻</span>
              </div>
              Device Info
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Device Type</label>
                <select
                  name="device_type"
                  value={form.device_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {DEVICE_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Browser</label>
                <select
                  name="browser"
                  value={form.browser}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {BROWSERS.map((b) => (
                    <option key={b} value={b}>
                      {b.charAt(0).toUpperCase() + b.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>OS</label>
                <select
                  name="os"
                  value={form.os}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {OS_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o.charAt(0).toUpperCase() + o.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="inline-flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    name="is_new_device"
                    checked={form.is_new_device}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-600 rounded-full peer-checked:bg-blue-500 transition-colors duration-300" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full peer-checked:translate-x-5 transition-transform duration-300" />
                </div>
                <span className="text-sm text-slate-300">New Device</span>
              </label>
            </div>
          </div>

          <div className="border-t border-slate-700/50" />

          {/* Additional */}
          <div>
            <h3 className={sectionTitle}>
              <div className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <span className="text-amber-400 text-xs">⚙️</span>
              </div>
              Additional
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Time of Day (0-23)</label>
                <input
                  type="number"
                  name="time_of_day"
                  value={form.time_of_day}
                  onChange={handleChange}
                  className={inputClass}
                  min="0"
                  max="23"
                />
              </div>
              <div>
                <label className={labelClass}>IP Address</label>
                <input
                  type="text"
                  name="ip_address"
                  value={form.ip_address}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 192.168.1.1"
                />
              </div>
              <div>
                <label className={labelClass}>Transactions Today</label>
                <input
                  type="number"
                  name="num_transactions_today"
                  value={form.num_transactions_today}
                  onChange={handleChange}
                  className={inputClass}
                  min="0"
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-3 cursor-pointer pb-1">
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="previous_fraud_history"
                      checked={form.previous_fraud_history}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-slate-600 rounded-full peer-checked:bg-red-500 transition-colors duration-300" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full peer-checked:translate-x-5 transition-transform duration-300" />
                  </div>
                  <span className="text-sm text-slate-300">Previous Fraud History</span>
                </label>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-violet-700 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <ScanSearch className="w-5 h-5" />
            )}
            {loading ? 'Analyzing…' : 'Analyze Transaction'}
          </button>
        </form>

        {/* Result */}
        <div>
          {result ? (
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 space-y-6 animate-in fade-in duration-500">
              {/* Risk badge */}
              <div className="flex justify-center">
                <RiskBadge score={result.final_score ?? result.risk_score} size="lg" />
              </div>

              {/* Prediction */}
              <div className="text-center">
                {result.prediction === 'fraud' ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/15 border border-red-500/30 rounded-xl">
                    <ShieldAlert className="w-6 h-6 text-red-400" />
                    <span className="text-2xl font-bold text-red-400">FRAUD</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    <span className="text-2xl font-bold text-emerald-400">SAFE</span>
                  </div>
                )}
              </div>

              {/* Confidence */}
              {result.confidence != null && (
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Confidence</span>
                    <span className="font-medium text-white">
                      {(result.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-violet-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${(result.confidence * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Score breakdown */}
              {(result.ml_score != null || result.rule_score != null) && (
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-medium">
                    Score Breakdown
                  </p>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>ML Score</span>
                        <span className="text-blue-400 font-medium">{result.ml_score ?? '—'}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full transition-all duration-700"
                          style={{ width: `${result.ml_score ?? 0}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Rule Score</span>
                        <span className="text-violet-400 font-medium">{result.rule_score ?? '—'}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-400 rounded-full transition-all duration-700"
                          style={{ width: `${result.rule_score ?? 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Reasons */}
              {result.reasons && result.reasons.length > 0 && (
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-medium">
                    Risk Factors
                  </p>
                  <div className="space-y-2">
                    {result.reasons.map((reason, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-sm text-amber-300">{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-12 flex flex-col items-center justify-center gap-4 h-full min-h-[400px]">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-violet-500/10 border border-blue-500/20 flex items-center justify-center">
                <ScanSearch className="w-10 h-10 text-slate-500" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-slate-400 mb-1">Results will appear here</p>
                <p className="text-sm text-slate-500">
                  Fill out the form and click &quot;Analyze Transaction&quot;
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
