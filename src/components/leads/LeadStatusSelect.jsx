import { LEAD_STATUSES, STATUS_CONFIG } from '../../utils/constants';

export default function LeadStatusSelect({
  value,
  onChange,
  disabled = false,
  size = 'sm',
}) {
  const config = STATUS_CONFIG[value] || STATUS_CONFIG.New;
  const sizeClass =
    size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Lead status"
      className={`cursor-pointer rounded-full border font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${config.badge} ${sizeClass}`}
    >
      {LEAD_STATUSES.map((status) => (
        <option
          key={status}
          value={status}
          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
        >
          {status}
        </option>
      ))}
    </select>
  );
}
