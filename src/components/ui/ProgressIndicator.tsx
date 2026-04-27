interface ProgressIndicatorProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  color?: 'indigo' | 'emerald' | 'amber';
}

export default function ProgressIndicator({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  color = 'indigo',
}: ProgressIndicatorProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  const colorClasses = {
    indigo: percentage > 0 ? 'bg-indigo-600' : 'bg-indigo-200',
    emerald: percentage > 0 ? 'bg-emerald-500' : 'bg-emerald-200',
    amber: percentage > 0 ? 'bg-amber-500' : 'bg-amber-200',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`${colorClasses[color]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%`, minWidth: percentage > 0 ? `${percentage}%` : '4px' }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-slate-500 mt-1.5 font-medium">{Math.round(percentage)}%</span>
      )}
    </div>
  );
}