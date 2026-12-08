import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, Pin, Plus } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { NOTIFICATION_TYPE_LABELS } from '../config/platformLinks';
import type { NotificationType, PlatformNotification, TrackId } from '../types/platform';

const SECTIONS: Array<{ id: TrackId; title: string; subtitle: string }> = [
  {
    id: 'scientific',
    title: 'إعلانات القسم العلمي',
    subtitle: 'الإشعارات الموجهة لطلاب الشعبة العلمية والإعلانات العامة',
  },
  {
    id: 'literary',
    title: 'إعلانات القسم الأدبي',
    subtitle: 'الإشعارات الموجهة لطلاب الشعبة الأدبية والإعلانات العامة',
  },
];

function sortNotifications(items: PlatformNotification[]) {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return `${b.publishedDate} ${b.publishedTime}`.localeCompare(
      `${a.publishedDate} ${a.publishedTime}`,
    );
  });
}

export function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    readNotificationIds,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = usePlatform();

  const [typeFilter, setTypeFilter] = useState<'all_types' | NotificationType>('all_types');
  const [viewStatus, setViewStatus] = useState<'active' | 'archived'>('active');

  // General announcements are intentionally visible in both sections.
  const groupedNotifications = useMemo(() => {
    const base = notifications
      .filter((item) => item.status === viewStatus)
      .filter((item) => typeFilter === 'all_types' || item.type === typeFilter);

    return {
      scientific: sortNotifications(
        base.filter((item) => item.targetSection === 'all' || item.targetSection === 'scientific'),
      ),
      literary: sortNotifications(
        base.filter((item) => item.targetSection === 'all' || item.targetSection === 'literary'),
      ),
    };
  }, [notifications, viewStatus, typeFilter]);

  const totalVisible = groupedNotifications.scientific.length + groupedNotifications.literary.length;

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
            الإعلانات مقسمة حسب الشعبة، وتظهر الإعلانات العامة في القسمين.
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

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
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

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all_types' | NotificationType)}
          aria-label="فلترة حسب نوع الإشعار"
          className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-600"
        >
          <option value="all_types">جميع أنواع الإشعارات</option>
          {Object.entries(NOTIFICATION_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {totalVisible === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 p-8 text-center">
          <Bell className="w-8 h-8 mx-auto mb-3 text-slate-400" aria-hidden="true" />
          <h2 className="font-bold text-slate-800 dark:text-white">
            {viewStatus === 'archived' ? 'لا توجد إشعارات مؤرشفة' : 'لا توجد إشعارات مطابقة حالياً'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            يمكن للمعلم نشر إشعار جديد في أي وقت من لوحة التحكم.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {SECTIONS.map((section) => {
            const sectionItems = groupedNotifications[section.id];
            return (
              <section
                key={section.id}
                aria-labelledby={`notifications-${section.id}`}
                className="min-w-0 space-y-4"
              >
                <div className="border-b-2 border-sky-600 dark:border-sky-500 pb-3">
                  <h2
                    id={`notifications-${section.id}`}
                    className="font-display text-xl font-bold text-[#0F2942] dark:text-white"
                  >
                    {section.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{section.subtitle}</p>
                </div>

                {sectionItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    لا توجد إعلانات لهذا القسم حالياً.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sectionItems.map((item) => {
                      const isRead = readNotificationIds.includes(item.id);
                      return (
                        <article
                          key={`${section.id}-${item.id}`}
                          onClick={() => markNotificationAsRead(item.id)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 border-r-4 border-r-sky-600 dark:border-r-sky-500 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sky-700 dark:text-sky-400">
                                {NOTIFICATION_TYPE_LABELS[item.type]}
                              </span>
                              {item.targetSection === 'all' && (
                                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5">
                                  إعلان عام
                                </span>
                              )}
                              {item.publishedDate && (
                                <span className="tabular-nums">
                                  {item.publishedDate} {item.publishedTime}
                                </span>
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

                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {item.body}
                          </p>

                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt="مرفق بالإشعار"
                              loading="lazy"
                              className="max-h-64 w-full rounded-lg object-contain bg-slate-50 dark:bg-slate-800"
                            />
                          )}

                          {item.linkUrl && (
                            <div className="pt-1">
                              <a
                                href={item.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(event) => event.stopPropagation()}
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
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
