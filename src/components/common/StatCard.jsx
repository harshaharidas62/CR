export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass = 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  onClick,
}) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`crm-card flex w-full items-start justify-between p-5 text-left transition-all ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md'
          : ''
      }`}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </Component>
  );
}
