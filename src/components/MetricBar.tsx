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
    <div className="grid grid-cols-3 gap-2 rounded-lg border border-soc-border bg-soc-bg p-2.5 text-xs">
      {metrics.map((metric) => (
        <div key={metric.label}>
          <span className="block text-slate-500">{metric.label}</span>
          <span
            className={
              metric.accent
                ? 'font-mono font-semibold text-cyan-400'
                : 'font-mono font-semibold text-slate-200'
            }
          >
            {metric.value}
          </span>
        </div>
      ))}
    </div>
  );
}
