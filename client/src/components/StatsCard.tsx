type StatsCardProps = {
  label: string;
  value: string;
};

export function StatsCard({ label, value }: StatsCardProps) {
  return (
    <article className="stats-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
