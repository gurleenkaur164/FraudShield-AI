import { useApi } from '../hooks/useApi';
import { getAnalytics } from '../services/api';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  BarChart3,
  ShieldAlert,
  ShieldCheck,
  Percent,
  Activity,
  TrendingUp,
  ScanSearch,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const COLORS = {
  safe: '#34d399',
  fraud: '#f87171',
  bar: '#818cf8',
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

export default function Dashboard() {
  const { data, loading, error } = useApi(getAnalytics);

  if (loading) return <LoadingSpinner size="lg" text="Loading dashboard…" />;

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
  const totalTransactions = stats.total_transactions ?? 0;
  const fraudCount = stats.fraud_count ?? 0;
  const safeCount = stats.safe_count ?? 0;
  const fraudPercent = totalTransactions > 0 ? ((fraudCount / totalTransactions) * 100).toFixed(1) : '0.0';
  const avgRiskScore = stats.avg_risk_score != null ? stats.avg_risk_score.toFixed(1) : '—';

  const pieData = [
    { name: 'Safe', value: safeCount },
    { name: 'Fraud', value: fraudCount },
  ];

  const riskDistribution = stats.risk_distribution || [];
  const timelineData = stats.timeline || [];

  if (totalTransactions === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-20">
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center border border-blue-500/30">
            <ScanSearch className="w-12 h-12 text-blue-400" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to FraudShield AI</h2>
          <p className="text-slate-400 max-w-md">
            Start by analyzing some transactions to see your fraud detection dashboard come to life.
          </p>
        </div>
        <a
          href="/analyze"
          className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-violet-700 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-105"
        >
          <ScanSearch className="w-4 h-4" />
          Analyze Your First Transaction
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time fraud detection overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Transactions"
          value={totalTransactions.toLocaleString()}
          subtitle="All time"
          icon={BarChart3}
          color="blue"
        />
        <StatCard
          title="Fraudulent"
          value={fraudCount.toLocaleString()}
          subtitle="Detected threats"
          icon={ShieldAlert}
          color="red"
        />
        <StatCard
          title="Safe"
          value={safeCount.toLocaleString()}
          subtitle="Verified clean"
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          title="Fraud %"
          value={`${fraudPercent}%`}
          subtitle="Fraud rate"
          icon={Percent}
          color="amber"
        />
        <StatCard
          title="Avg Risk Score"
          value={avgRiskScore}
          subtitle="Mean score"
          icon={Activity}
          color="violet"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie chart */}
        <ChartCard title="Fraud vs Safe" subtitle="Transaction distribution">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={COLORS.safe} />
                <Cell fill={COLORS.fraud} />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
                formatter={(value) => <span className="text-slate-300">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Bar chart */}
        <ChartCard title="Risk Distribution" subtitle="Transactions by risk range">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={riskDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill={COLORS.bar} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Area chart */}
        <ChartCard title="Transactions Over Time" subtitle="Fraud vs safe trend">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="colorSafe" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.safe} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.safe} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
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
                fill="url(#colorSafe)"
                name="Safe"
              />
              <Area
                type="monotone"
                dataKey="fraud"
                stackId="1"
                stroke={COLORS.fraud}
                fill="url(#colorFraud)"
                name="Fraud"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
