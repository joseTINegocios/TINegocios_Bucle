'use client';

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
  const percentage = Math.min(Math.max(value, 0), max);

  const sizes = {
    sm: 48,
    md: 80,
    lg: 120,
  };

  const strokeWidths = {
    sm: 4,
    md: 6,
    lg: 8,
  };

  const radius = (sizes[size] - strokeWidths[size]) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const colors = {
    indigo: { stroke: '#4f46e5', bg: '#c7d2fe' },
    emerald: { stroke: '#10b981', bg: '#a7f3d0' },
    amber: { stroke: '#f59e0b', bg: '#fef3c7' },
  };

  const labelSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
  };

  const px = sizes[size];
  const center = px / 2;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={px} height={px}>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={colors[color].bg}
          strokeWidth={strokeWidths[size]}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={colors[color].stroke}
          strokeWidth={strokeWidths[size]}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
          style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}
        />
      </svg>
      {showLabel && (
        <span className={`absolute font-bold ${labelSizes[size]} text-slate-700`}>
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}