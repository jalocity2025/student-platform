import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, Pin, Plus } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { NOTIFICATION_TYPE_LABELS } from '../config/platformLinks';
import type { NotificationTarget, NotificationType } from '../types/platform';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';

export function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    readNotificationIds,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = usePlatform();

  const [targetFilter, setTargetFilter] = useState<'all_targets' | NotificationTarget>('all_targets');
  const [typeFilter, setTypeFilter] = useState<'all_types' | NotificationType>('all_types');
  const [viewStatus, setViewStatus] = useState<'active' | 'archived'>('active');

  const filteredNotifications = useMemo(() => {
    return notifications
      .filter((n) => n.status === viewStatus)
      .filter((n) => (targetFilter === 'all_targets' ? true : n.targetSection === targetFilter))
      .filter((n) => (typeFilter === 'all_types' ? true : n.type === typeFilter))
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return `${b.publishedDate} ${b.publishedTime}`.localeCompare(
          `${a.publishedDate} ${a.publishedTime}`,
        );
      });
  }, [notifications, viewStatus, targetFilter, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span>تحديث فوري من قاعدة البيانات</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
            الإشعارات والإعلانات
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            متابعة مواعيد الامتحانات، تسليم الكراس والتمارين، الدروس الجديدة، والروابط المهمة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            غير مقروء: {unreadNotificationsCount}
          </span>
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            disabled={unreadNotificationsCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            <span>تحديد الكل كمقروء</span>
          </button>
          <Link
            to="/admin?tab=notifications"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>نشر إشعار (للمعلم)</span>
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewStatus('active')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewStatus === 'active'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              الإشعارات الحالية
            </button>
            <button
              type="button"
              onClick={() => setViewStatus('archived')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewStatus === 'archived'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              الأرشيف
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                { key: 'all_targets', label: 'الجميع' },
                { key: 'all', label: 'عام لكل الطلاب' },
                { key: 'scientific', label: 'القسم العلمي' },
                { key: 'literary', label: 'القسم الأدبي' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTargetFilter(opt.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  targetFilter === opt.key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all_types' | NotificationType)}
          aria-label="فلترة حسب نوع الإشعار"
          className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-600"
        >
          <option value="all_types">جميع أنواع الإشعارات (12 نوعاً)</option>
          {Object.entries(NOTIFICATION_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {filteredNotifications.length === 0 ? (
        <EmptyFirebaseSection
          title={
            viewStatus === 'archived'
              ? 'لا توجد إشعارات مؤرشفة'
              : 'لا توجد إشعارات مطابقة حالياً'
          }
          description="يمكن للمعلم نشر إشعار جديد في أي وقت من لوحة التحكم."
          actionLabel="الانتقال لنشر إشعار"
          actionTo="/admin?tab=notifications"
        />
      ) : (
        <div className="space-y-4">
          {filteredNotifications.map((item) => {
            const isRead = readNotificationIds.includes(item.id);
            return (
              <article
                key={item.id}
                onClick={() => markNotificationAsRead(item.id)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {NOTIFICATION_TYPE_LABELS[item.type]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.targetSection === 'all'
                        ? 'جميع الطلاب'
                        : item.targetSection === 'scientific'
                          ? 'القسم العلمي'
                          : 'القسم الأدبي'}
                    </span>
                    {item.publishedDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.publishedDate} {item.publishedTime}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {item.isPinned && (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                        <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>مثبت</span>
                      </span>
                    )}
                    {!isRead && (
                      <span className="font-bold text-sky-700 dark:text-sky-400">جديد</span>
                    )}
                  </div>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.body}
                </p>

                {item.linkUrl && (
                  <div className="pt-1">
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] dark:text-sky-400 hover:underline"
                    >
                      <span>فتح الرابط المرتبط</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
