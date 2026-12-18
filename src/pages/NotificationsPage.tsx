import { useMemo, useState } from 'react';
import { Bell, CheckCheck, ExternalLink, Pin } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { NOTIFICATION_TYPE_LABELS } from '../config/platformLinks';
import type { NotificationType, PlatformNotification } from '../types/platform';

type SectionFilter = 'all' | 'scientific' | 'literary';

const SECTION_TABS: Array<{ id: SectionFilter; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'scientific', label: 'القسم العلمي' },
  { id: 'literary', label: 'القسم الأدبي' },
];

function sortNotifications(items: PlatformNotification[]) {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return `${b.publishedDate} ${b.publishedTime}`.localeCompare(
      `${a.publishedDate} ${a.publishedTime}`,
    );
  });
}

function sectionBadge(item: PlatformNotification): string {
  if (item.targetSection === 'scientific') return 'القسم العلمي';
  if (item.targetSection === 'literary') return 'القسم الأدبي';
  return 'إعلان عام';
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
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  // قائمة واحدة: الإعلان العام يظهر مرة واحدة فقط، مع تبويبات للقسمين.
  const visibleNotifications = useMemo(() => {
    const seen = new Set<string>();
    const deduped = notifications.filter((item) => {
      const key = item.id || `${item.title}|${item.publishedDate}|${item.body}`;
      const contentKey = `${item.title.trim()}|${item.publishedDate}|${item.body.trim()}`;
      if (seen.has(key) || seen.has(contentKey)) return false;
      seen.add(key);
      seen.add(contentKey);
      return true;
    });

    return sortNotifications(
      deduped
        .filter((item) => item.status === viewStatus)
        .filter((item) => typeFilter === 'all_types' || item.type === typeFilter)
        .filter(
          (item) =>
            sectionFilter === 'all' ||
            item.targetSection === 'all' ||
            item.targetSection === sectionFilter,
        ),
    );
  }, [notifications, viewStatus, typeFilter, sectionFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-sky-700 dark:text-sky-300">
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span>إعلانات المنصة</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2942] dark:text-white">
            الإشعارات والإعلانات
          </h1>
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
            كل الإعلانات في قائمة واحدة، والإعلان العام يظهر مرة واحدة فقط.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 tabular-nums">
            غير مقروء: {unreadNotificationsCount}
          </span>
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            disabled={unreadNotificationsCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-extrabold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            <span>تحديد الكل كمقروء</span>
          </button>
        </div>
      </div>

      <div
        className="grid grid-cols-3 gap-2"
        role="tablist"
        aria-label="اختر القسم"
      >
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={sectionFilter === tab.id}
            onClick={() => setSectionFilter(tab.id)}
            className={`min-h-[52px] rounded-xl border-2 px-3 py-3 text-base font-extrabold transition-colors cursor-pointer ${
              sectionFilter === tab.id
                ? 'border-[#0F2942] bg-[#0F2942] text-white dark:border-sky-500 dark:bg-sky-600'
                : 'border-slate-300 bg-white text-slate-900 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setViewStatus('active')}
            className={`px-4 py-2 min-h-[44px] rounded-md text-sm font-extrabold transition-colors cursor-pointer ${
              viewStatus === 'active'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            الإشعارات الحالية
          </button>
          <button
            type="button"
            onClick={() => setViewStatus('archived')}
            className={`px-4 py-2 min-h-[44px] rounded-md text-sm font-extrabold transition-colors cursor-pointer ${
              viewStatus === 'archived'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            الأرشيف
          </button>
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all_types' | NotificationType)}
          aria-label="فلترة حسب نوع الإشعار"
          className="px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
        >
          <option value="all_types">جميع أنواع الإشعارات</option>
          {Object.entries(NOTIFICATION_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {visibleNotifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 p-8 text-center">
          <Bell className="w-8 h-8 mx-auto mb-3 text-slate-500" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {viewStatus === 'archived' ? 'لا توجد إشعارات مؤرشفة' : 'لا توجد إشعارات حالياً'}
          </h2>
          <p className="mt-1 text-base font-semibold text-slate-700 dark:text-slate-200">
            ستظهر الإعلانات الجديدة هنا عند نشرها.
          </p>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-3xl space-y-3">
          {visibleNotifications.map((item) => {
            const isRead = readNotificationIds.includes(item.id);
            return (
              <article
                key={item.id}
                onClick={() => markNotificationAsRead(item.id)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 border-r-4 border-r-sky-600 dark:border-r-sky-500 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sky-800 dark:text-sky-300">
                      {NOTIFICATION_TYPE_LABELS[item.type]}
                    </span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-bold">
                      {sectionBadge(item)}
                    </span>
                    {item.publishedDate && (
                      <span className="tabular-nums font-semibold">
                        {item.publishedDate} {item.publishedTime}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {item.isPinned && (
                      <span className="inline-flex items-center gap-1 font-extrabold text-amber-800 dark:text-amber-300">
                        <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>مثبت</span>
                      </span>
                    )}
                    {!isRead && (
                      <span className="font-extrabold text-sky-800 dark:text-sky-300">جديد</span>
                    )}
                  </div>
                </div>

                <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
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
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-extrabold text-[#0F2942] dark:text-sky-300 hover:underline"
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
