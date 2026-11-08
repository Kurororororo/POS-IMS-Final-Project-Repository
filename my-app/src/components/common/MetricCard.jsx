import '../../styles/quickbite.css';

export default function MetricCard({
  title,
  value,
  subtitle,
  icon,
  badgeText,
  isCurrency = false
}) {
  const formattedValue = isCurrency && typeof value === 'number'
    ? `₱${value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : value;

  return (
    <div className="qb-kpi-card">
      <div className="qb-kpi-header">
        <span>{title}</span>
        {icon && <span>{icon}</span>}
      </div>
      <div className="qb-kpi-value">{formattedValue}</div>
      {subtitle && (
        <div className="qb-kpi-footer">
          {badgeText && <strong>{badgeText} · </strong>}
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
}
