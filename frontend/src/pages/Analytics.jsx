import { useApi } from '../hooks/useApi';
import { getAnalytics } from '../services/api';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  AlertTriangle,
  Globe,
  Percent,
  DollarSign,
  ShieldAlert,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const COLORS = {
  safe: '#34d399',
  fraud: '#f87171',
  bar: '#818cf8',
  amber: '#fbbf24',
  teal: '#2dd4bf',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800/95 backdrop-blur-xl border border-slate-600/50 rounded-xl px-4 py-3 shadow-xl">
      {label && <p className="text-xs text-slate-400 mb-2">{label}</p>}
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const { data, loading, error } = useApi(getAnalytics);

  if (loading) return <LoadingSpinner size="lg" text="Loading analytics…" />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-red-400" />
        </div>
        <p className="text-slate-300 font-semibold">Failed to load analytics</p>
        <p className="text-sm text-slate-500">{error}</p>
      </div>
    );
  }

  const stats = data || {};
  const topReasons = stats.top_reasons || [];
  const topMerchants = stats.top_merchants || [];
  const timeline = stats.timeline || [];
  const fraudPercent =
    stats.total_transactions > 0
      ? ((stats.fraud_count / stats.total_transactions) * 100).toFixed(1)
      : '0.0';

  const mostCommonReason = topReasons.length > 0 ? topReasons[0].reason || topReasons[0].name || '—' : '—';
  const highestRiskCountry = stats.highest_risk_country || '—';
  const avgAmount = stats.avg_amount != null ? `$${stats.avg_amount.toFixed(0)}` : '—';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Deep-dive into fraud detection patterns</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Top Fraud Reason"
          value={mostCommonReason}
          subtitle="Most frequent trigger"
          icon={AlertTriangle}
          color="amber"
        />
        <StatCard
          title="Highest Risk Country"
          value={highestRiskCountry}
          subtitle="By fraud rate"
          icon={Globe}
          color="red"
        />
        <StatCard
          title="Fraud Percentage"
          value={`${fraudPercent}%`}
          subtitle="Overall detection rate"
          icon={Percent}
          color="violet"
        />
        <StatCard
          title="Avg Transaction"
          value={avgAmount}
          subtitle="Mean transaction amount"
          icon={DollarSign}
          color="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Merchants */}
        <ChartCard title="Top Merchants" subtitle="Most frequently analyzed categories">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topMerchants} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis
                dataKey="merchant"
                type="category"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill={COLORS.teal} radius={[0, 6, 6, 0]} name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Fraud reasons */}
        <ChartCard title="Fraud Reasons" subtitle="Frequency of risk factors">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topReasons}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="reason"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill={COLORS.amber} radius={[6, 6, 0, 0]} name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Timeline */}
      <ChartCard title="Fraud vs Safe Over Time" subtitle="Transaction analysis trends">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={timeline}>
            <defs>
              <linearGradient id="analyticsSafe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.safe} stopOpacity={0.3} />
                <stop offset="95%" stopColor={COLORS.safe} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="analyticsFraud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.fraud} stopOpacity={0.3} />
                <stop offset="95%" stopColor={COLORS.fraud} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="safe"
              stackId="1"
              stroke={COLORS.safe}
              fill="url(#analyticsSafe)"
              name="Safe"
            />
            <Area
              type="monotone"
              dataKey="fraud"
              stackId="1"
              stroke={COLORS.fraud}
              fill="url(#analyticsFraud)"
              name="Fraud"
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
