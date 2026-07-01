export default function LoadingSpinner({ size = 'md', text }) {
  const sizeMap = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-14 h-14 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div
        className={`
          ${sizeMap[size] || sizeMap.md}
          border-blue-400 border-t-transparent
          rounded-full animate-spin
        `}
      />
      {text && (
        <p className="text-sm text-slate-400 animate-pulse">{text}</p>
      )}
    </div>
  );
}
