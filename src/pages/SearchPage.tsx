import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

interface QuickPortalEntry {
  title: string;
  sectionLabel: string;
  description: string;
  to: string;
}

const PORTAL_ENTRIES: QuickPortalEntry[] = [
  {
    title: 'القسم العلمي – تقنية المعلومات',
    sectionLabel: 'القسم العلمي',
    description: 'فهرس الفصول والدروس والملخصات والأنشطة التفاعلية للقسم العلمي.',
    to: '/scientific',
  },
  {
    title: 'القسم الأدبي – تقنية المعلومات',
    sectionLabel: 'القسم الأدبي',
    description: 'فهرس الفصول والدروس والملخصات والأنشطة التفاعلية للقسم الأدبي.',
    to: '/literary',
  },
  {
    title: 'فيديوهات القسم العلمي',
    sectionLabel: 'الفيديوهات التعليمية · العلمي',
    description: 'مكتبة الشروحات المرئية لطلاب الصف الثالث العلمي.',
    to: '/videos?track=scientific',
  },
  {
    title: 'فيديوهات القسم الأدبي',
    sectionLabel: 'الفيديوهات التعليمية · الأدبي',
    description: 'مكتبة الشروحات المرئية لطلاب الصف الثالث الأدبي.',
    to: '/videos?track=literary',
  },
  {
    title: 'مذكرة أسئلة تقنية المعلومات – الثالث العلمي',
    sectionLabel: 'القسم العلمي · المذكرات',
    description: 'مذكرة الأسئلة والتدريبات بصيغة PDF.',
    to: '/question-bank',
  },
  {
    title: 'الاختبارات والمراجعة',
    sectionLabel: 'القسم العلمي · التقييم',
    description: 'تطبيق أسئلة واختبارات ومراجعة الثالث العلمي.',
    to: '/quizzes',
  },
  {
    title: 'الامتحانات الشهرية',
    sectionLabel: 'بوابة الامتحانات',
    description: 'صفحة الامتحانات الشهرية المعتمدة.',
    to: '/exams',
  },
  {
    title: 'النشاطات المدرسية',
    sectionLabel: 'ثانوية صلاح الدين جالو',
    description: 'المسابقات والمعارض والنشاطات العلمية والثقافية والتقنية.',
    to: '/activities',
  },
  {
    title: 'الإشعارات والإعلانات',
    sectionLabel: 'التنبيهات والمواعيد',
    description: 'مواعيد الامتحانات وتسليم الكراس والتمارين.',
    to: '/notifications',
  },
];

export function SearchPage() {
  const { chapters, lessons, summaries, notifications, activities, schoolActivities } =
    usePlatform();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const portalMatches = PORTAL_ENTRIES.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q),
    );

    const lessonMatches = lessons.filter(
      (l) =>
        l.isPublished &&
        (!q || l.title.toLowerCase().includes(q) || l.content.toLowerCase().includes(q)),
    );
    const chapterMatches = chapters.filter(
      (c) =>
        c.isPublished &&
        (!q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)),
    );
    const summaryMatches = summaries.filter(
      (s) =>
        s.isPublished &&
        (!q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
    );
    const notifMatches = notifications.filter(
      (n) =>
        n.status === 'active' &&
        (!q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)),
    );
    const activityMatches = activities.filter(
      (a) => a.isPublished && (!q || a.title.toLowerCase().includes(q)),
    );
    const schoolMatches = schoolActivities.filter(
      (sa) => sa.isPublished && (!q || sa.title.toLowerCase().includes(q)),
    );

    return {
      portalMatches,
      lessonMatches,
      chapterMatches,
      summaryMatches,
      notifMatches,
      activityMatches,
      schoolMatches,
    };
  }, [query, lessons, chapters, summaries, notifications, activities, schoolActivities]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
          البحث في المنصة
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          ابحث في الدروس، الفصول، الملخصات، الفيديوهات، الأنشطة، الإشعارات، وبوابات المراجعة.
        </p>

        <div className="relative">
          <Search
            className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب كلمة البحث (مثلاً: العلمي، الأدبي، الامتحانات، فيديوهات...)"
            aria-label="البحث العام في المنصة"
            className="w-full pr-12 pl-4 py-3.5 min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      {/* Dynamic Lessons Matches */}
      {results.lessonMatches.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            الدروس المطابقة ({results.lessonMatches.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.lessonMatches.map((lesson) => {
              const ch = chapters.find((c) => c.id === lesson.chapterId);
              return (
                <Link
                  key={lesson.id}
                  to={`/lesson/${lesson.sectionId}/${lesson.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-sky-500 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {lesson.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
                      {ch ? ` · ${ch.title}` : ''}
                    </div>
                    <div className="font-display font-bold text-slate-900 dark:text-white">
                      {lesson.title}
                    </div>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic Notifications Matches */}
      {results.notifMatches.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            الإشعارات المطابقة ({results.notifMatches.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.notifMatches.map((n) => (
              <Link
                key={n.id}
                to="/notifications"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-sky-500 transition-colors space-y-1"
              >
                <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {n.targetSection === 'all'
                    ? 'جميع الطلاب'
                    : n.targetSection === 'scientific'
                      ? 'القسم العلمي'
                      : 'القسم الأدبي'}
                </div>
                <div className="font-display font-bold text-slate-900 dark:text-white">{n.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{n.body}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Portals */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          البوابات والأقسام المطابقة ({results.portalMatches.length})
        </h2>

        {results.portalMatches.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
            لا توجد بوابات مطابقة لكلمة «{query}».
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.portalMatches.map((entry) => (
              <Link
                key={entry.to}
                to={entry.to}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-500 transition-colors flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {entry.sectionLabel}
                  </div>
                  <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {entry.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{entry.description}</p>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
