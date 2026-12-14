import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRightLeft,
  Pencil,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

const TYPE_META = {
  created: {
    icon: PlusCircle,
    badge:
      'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
  },
  updated: {
    icon: Pencil,
    badge:
      'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  status: {
    icon: ArrowRightLeft,
    badge:
      'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  deleted: {
    icon: Trash2,
    badge:
      'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
  },
};

export default function ActivityTimeline({
  activities = [],
  existingLeadIds = [],
  limit = 6,
}) {
  const existingSet = new Set(existingLeadIds.map(String));
  const visibleActivities = activities.slice(0, limit);

  if (visibleActivities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Activity className="h-7 w-7 text-slate-300 dark:text-slate-600" />
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          No recent activity recorded yet.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {visibleActivities.map((item) => {
        const meta = TYPE_META[item.type] || TYPE_META.updated;
        const Icon = meta.icon;
        const canLink =
          item.type !== 'deleted' && existingSet.has(String(item.leadId));

        return (
          <li key={item.id} className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.badge}`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                {canLink ? (
                  <Link
                    to={`/leads/${item.leadId}`}
                    className="truncate text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                  >
                    {item.leadName}
                  </Link>
                ) : (
                  <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {item.leadName}
                  </span>
                )}
                <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                  {formatRelativeTime(item.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {item.description}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
