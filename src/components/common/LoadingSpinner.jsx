import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
  size = 'md',
}) {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-9 w-9' : 'h-6 w-6';

  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-9 w-9 animate-spin text-navy-700 dark:text-blue-400" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-12">
      <Loader2
        className={`${sizeClass} animate-spin text-navy-700 dark:text-blue-400`}
      />
      {label && (
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      )}
    </div>
  );
}
