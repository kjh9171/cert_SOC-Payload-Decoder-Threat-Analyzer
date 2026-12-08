interface Metric {
  label: string;
  value: string;
  accent?: boolean;
}

interface MetricBarProps {
  metrics: Metric[];
}

export function MetricBar({ metrics }: MetricBarProps) {
  return (
    <div className="grid grid-cols-3 divide-x divide-soc-border text-xs">
      {metrics.map((metric) => (
        <div key={metric.label} className="px-3 first:pl-0 last:pr-0">
          <span className="block text-[10px] uppercase tracking-wide text-slate-400">
            {metric.label}
          </span>
          <span
            className={
              metric.accent
                ? 'font-mono font-medium text-teal-700'
                : 'font-mono font-medium text-slate-700'
            }
          >
            {metric.value}
          </span>
        </div>
      ))}
    </div>
  );
}
