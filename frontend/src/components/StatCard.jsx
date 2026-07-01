const colorMap = {
  emerald: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    shadow: 'shadow-emerald-500/10',
    iconBg: 'bg-emerald-500/20',
  },
  red: {
    bg: 'bg-red-500/15',
    text: 'text-red-400',
    border: 'border-red-500/30',
    shadow: 'shadow-red-500/10',
    iconBg: 'bg-red-500/20',
  },
  amber: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    shadow: 'shadow-amber-500/10',
    iconBg: 'bg-amber-500/20',
  },
  blue: {
    bg: 'bg-blue-500/15',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
    shadow: 'shadow-blue-500/10',
    iconBg: 'bg-blue-500/20',
  },
  violet: {
    bg: 'bg-violet-500/15',
    text: 'text-violet-400',
    border: 'border-violet-500/30',
    shadow: 'shadow-violet-500/10',
    iconBg: 'bg-violet-500/20',
  },
};

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue' }) {
  const c = colorMap[color] || colorMap.blue;

  return (
    <div
      className={`
        group relative overflow-hidden
        bg-slate-800/50 backdrop-blur-xl
        border ${c.border}
        rounded-2xl p-5
        hover:scale-[1.02] hover:shadow-xl ${c.shadow}
        transition-all duration-300 cursor-default
      `}
    >
      {/* Subtle gradient glow */}
      <div
        className={`absolute inset-0 ${c.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
      />

      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
            {title}
          </p>
          <p className={`text-2xl font-bold ${c.text} mb-1 truncate`}>
            {value ?? '—'}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`${c.iconBg} p-3 rounded-xl shrink-0 ml-3`}>
            <Icon className={`w-5 h-5 ${c.text}`} />
          </div>
        )}
      </div>
    </div>
  );
}
