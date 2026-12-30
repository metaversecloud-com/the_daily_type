export const StatStrip = ({
  className = "",
  stats,
}: {
  className?: string;
  stats: [label: string, value: string | number][];
}) => (
  <dl className={`tg-strip ${className}`}>
    {stats.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export default StatStrip;
