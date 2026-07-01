import { useState, useEffect, useCallback } from 'react';
import { getHistory, deleteHistory } from '../services/api';
import TransactionTable from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { Filter, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';

const COUNTRIES = ['All', 'US', 'UK', 'IN', 'NG', 'BR', 'RU', 'CN', 'DE', 'JP', 'FR'];

const btnClass =
  'px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 border';
const btnActive =
  'bg-blue-500/20 text-blue-400 border-blue-500/40';
const btnInactive =
  'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white hover:bg-slate-700/50';
const inputClass =
  'bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300';

export default function History() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [country, setCountry] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const perPage = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { skip: (page - 1) * perPage, limit: perPage };
      if (filter !== 'all') params.prediction = filter;
      if (country !== 'All') params.country = country;
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      const res = await getHistory(params);
      const resData = res.data;
      if (Array.isArray(resData)) {
        setData(resData);
        setTotal(resData.length);
      } else {
        setData(resData.items || resData.data || []);
        setTotal(resData.total || resData.count || (resData.items || resData.data || []).length);
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, country, startDate, endDate, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteHistory();
      setData([]);
      setTotal(0);
      setShowConfirm(false);
      setPage(1);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setFilter('all');
    setCountry('All');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const totalPages = Math.ceil(total / perPage) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Transaction History</h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse and filter past transaction analyses
          </p>
        </div>
        <button
          onClick={() => setShowConfirm(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/30 text-sm font-medium hover:bg-red-500/25 transition-all duration-300"
        >
          <Trash2 className="w-4 h-4" />
          Delete All
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete All History?</h3>
            <p className="text-sm text-slate-400 mb-6">
              This action cannot be undone. All transaction history will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Filters
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Prediction filter */}
          <div className="flex rounded-lg overflow-hidden border border-slate-700/50">
            {['all', 'fraud', 'safe'].map((f) => (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1); }}
                className={`${btnClass} rounded-none border-0 ${filter === f ? btnActive : btnInactive}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Country */}
          <select
            value={country}
            onChange={(e) => { setCountry(e.target.value); setPage(1); }}
            className={`${inputClass} min-w-[100px]`}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Date range */}
          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
            className={inputClass}
            placeholder="Start date"
          />
          <span className="text-slate-500 text-sm">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
            className={inputClass}
            placeholder="End date"
          />

          {/* Clear */}
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Table */}
      <TransactionTable data={data} loading={loading} />

      {/* Pagination */}
      {total > perPage && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-white disabled:opacity-30 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-slate-400">
            Page <span className="text-white font-medium">{page}</span> of{' '}
            <span className="text-white font-medium">{totalPages}</span>
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-white disabled:opacity-30 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
