function getRiskInfo(score) {
  if (score <= 30)
    return { label: 'Low Risk', color: 'emerald', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', ring: 'stroke-emerald-400' };
  if (score <= 50)
    return { label: 'Medium Risk', color: 'amber', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', ring: 'stroke-amber-400' };
  if (score <= 75)
    return { label: 'High Risk', color: 'orange', bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/40', ring: 'stroke-orange-400' };
  return { label: 'Critical Risk', color: 'red', bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/40', ring: 'stroke-red-400' };
}

export default function RiskBadge({ score, size = 'md' }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score ?? 0)));
  const info = getRiskInfo(safeScore);

  if (size === 'lg') {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (safeScore / 100) * circumference;

    return (
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-36 h-36">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-slate-700/50"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={`${info.ring} transition-all duration-1000 ease-out`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${info.text}`}>{safeScore}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Risk</span>
          </div>
        </div>
        <span className={`text-sm font-semibold ${info.text} px-3 py-1 rounded-full ${info.bg} ${info.border} border`}>
          {info.label}
        </span>
      </div>
    );
  }

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5 gap-1' : 'text-sm px-3 py-1 gap-1.5';

  return (
    <span
      className={`
        inline-flex items-center ${sizeClasses}
        rounded-full font-semibold
        ${info.bg} ${info.text} ${info.border} border
        transition-all duration-300
      `}
    >
      <span className="font-bold">{safeScore}</span>
      <span className="opacity-75">•</span>
      <span className="font-medium">{info.label}</span>
    </span>
  );
}
