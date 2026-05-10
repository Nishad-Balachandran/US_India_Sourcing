type MetricCardProps = {
  label: string;
  value: string;
  delay?: string;
};

export function MetricCard({ label, value, delay = "0ms" }: MetricCardProps) {
  return (
    <div
      className="card p-5 animate-rise"
      style={{ animationDelay: delay }}
    >
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
