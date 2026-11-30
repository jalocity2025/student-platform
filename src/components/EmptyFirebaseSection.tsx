import { Database, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyFirebaseSectionProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}

export function EmptyFirebaseSection({
  title,
  description,
  actionLabel = 'إعداد ربط قاعدة البيانات',
  actionTo = '/admin',
}: EmptyFirebaseSectionProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 flex items-center justify-center shrink-0 text-[#0F2942] dark:text-sky-400">
          <Database className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            {description}
          </p>
        </div>
      </div>

      {actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
