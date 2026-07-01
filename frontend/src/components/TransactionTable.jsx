import RiskBadge from './RiskBadge';
import { AlertTriangle, Inbox } from 'lucide-react';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAmount(amount) {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function TransactionTable({ data = [], loading }) {
  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-8">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading transactions…</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-12">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center">
            <Inbox className="w-8 h-8 text-slate-500" />
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-300 mb-1">No transactions found</p>
            <p className="text-sm text-slate-500">
              Start analyzing transactions to see them appear here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50">
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Date
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Amount
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Merchant
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Country
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Prediction
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Risk Score
              </th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Reasons
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={row.id || idx}
                className={`
                  border-b border-slate-700/30 transition-colors duration-200
                  hover:bg-slate-700/30
                  ${idx % 2 === 0 ? 'bg-slate-800/30' : 'bg-slate-800/10'}
                `}
              >
                <td className="px-5 py-4 text-slate-300 whitespace-nowrap">
                  {formatDate(row.timestamp || row.created_at)}
                </td>
                <td className="px-5 py-4 text-white font-medium whitespace-nowrap">
                  {formatAmount(row.amount)}
                </td>
                <td className="px-5 py-4 text-slate-300 capitalize whitespace-nowrap">
                  {row.merchant_category || '—'}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 bg-slate-700/50 rounded-md text-slate-300 text-xs font-medium">
                    {row.country || '—'}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  {row.prediction === 'fraud' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-semibold border border-red-500/30">
                      <AlertTriangle className="w-3 h-3" />
                      FRAUD
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-semibold border border-emerald-500/30">
                      SAFE
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <RiskBadge score={row.risk_score ?? row.final_score} size="sm" />
                </td>
                <td className="px-5 py-4 max-w-xs">
                  <div className="flex flex-wrap gap-1">
                    {(row.reasons || []).map((r, i) => (
                      <span
                        key={i}
                        className="inline-block px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs rounded-md border border-amber-500/20"
                      >
                        {r}
                      </span>
                    ))}
                    {(!row.reasons || row.reasons.length === 0) && (
                      <span className="text-slate-500 text-xs">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
