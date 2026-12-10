import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft,
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Download,
  FileText,
  Layers,
  PlayCircle,
  Sparkles,
  Video,
  Search,
  X,
} from 'lucide-react';
import type { PlatformNotification, SchoolProject, TrackId } from '../types/platform';
import { usePlatform } from '../context/PlatformContext';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { SafeImage } from '../components/SafeImage';
import { assetUrl } from '../utils/assetUrl';

interface TrackPageProps {
  track: TrackId;
}

type QuickAccessItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  tone: 'sky' | 'teal' | 'emerald' | 'violet' | 'amber' | 'blue' | 'indigo' | 'rose';
  count?: string;
  to?: string;
  anchorId?: string;
};

function sortNewestNotifications(items: PlatformNotification[]) {
  return [...items].sort((a, b) =>
    `${b.publishedDate || ''} ${b.publishedTime || ''}`.localeCompare(
      `${a.publishedDate || ''} ${a.publishedTime || ''}`,
    ),
  );
}

function sortNewestProjects(items: SchoolProject[]) {
  return [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function TrackPage({ track }: TrackPageProps) {
  const {
    chapters, lessons, summaries, activities, externalLinks,
    schoolProjects, notifications, readNotificationIds,
  } = usePlatform();
  // تعرض الفصول ودروسها مفتوحة افتراضياً حتى يجد الطالب المحتوى أمامه مباشرة.
  const [collapsedChapterIds, setCollapsedChapterIds] = useState<string[]>([]);
  const [lessonSearch, setLessonSearch] = useState('');

  // Strict isolation between Scientific and Literary track records
  const trackChapters = chapters
    .filter((c) => c.sectionId === track && c.isPublished)
    .sort((a, b) => a.order - b.order);
  const trackLessons = lessons
    .filter((l) => l.sectionId === track && l.isPublished)
    .sort((a, b) => a.order - b.order);
  const trackSummaries = summaries.filter((s) => s.sectionId === track && s.isPublished);
  const trackResources = trackSummaries.filter((s) => Boolean(s.fileUrl?.trim()));
  const configuredQuestionBankUrl = track === 'scientific'
    ? externalLinks.questionBankPdfUrl?.trim()
    : '';
  const hasQuestionBankInResources = Boolean(
    configuredQuestionBankUrl && trackResources.some((resource) => resource.fileUrl?.trim() === configuredQuestionBankUrl),
  );
  if (configuredQuestionBankUrl && !hasQuestionBankInResources) {
    trackResources.push({
      id: 'configured-scientific-question-bank',
      sectionId: 'scientific',
      resourceType: 'question_bank',
      title: 'مذكرة أسئلة تقنية المعلومات – الثالث العلمي',
      description: externalLinks.questionBankDescription || 'مذكرة أسئلة القسم العلمي',
      fileUrl: configuredQuestionBankUrl,
      isPublished: true,
    });
  }
  const trackActivities = activities.filter((a) => a.sectionId === track && a.isPublished);
  const trackProjects = sortNewestProjects(
    schoolProjects.filter((project) => project.sectionId === track && project.isPublished),
  );
  const trackNotifications = sortNewestNotifications(
    notifications.filter((item) =>
      item.status === 'active' && (item.targetSection === 'all' || item.targetSection === track),
    ),
  );
  const unreadTrackNotifications = trackNotifications.filter(
    (item) => !readNotificationIds.includes(item.id),
  ).length;
  const recentProjects = trackProjects.slice(0, 5);
  const recentNotifications = trackNotifications.slice(0, 5);
  const normalizedSearch = lessonSearch.trim().toLocaleLowerCase('ar');
  const visibleLessons = useMemo(() => normalizedSearch
    ? trackLessons.filter((lesson) => lesson.title.toLocaleLowerCase('ar').includes(normalizedSearch))
    : trackLessons, [trackLessons, normalizedSearch]);

  const isScientific = track === 'scientific';
  const title = isScientific
    ? 'القسم العلمي – تقنية المعلومات'
    : 'القسم الأدبي – تقنية المعلومات';
  const description = isScientific
    ? 'بوابة طلاب الصف الثالث الثانوي (القسم العلمي): فهرس الفصول، شرح الدروس، الملخصات، الأنشطة التفاعلية، ومذكرة الأسئلة والاختبارات.'
    : 'بوابة طلاب الصف الثالث الثانوي (القسم الأدبي): فهرس الفصول، شروحات الدروس المبسطة، الملخصات، الأنشطة التفاعلية، والفيديوهات التعليمية.';
  const visualSrc = isScientific
    ? assetUrl('src/assets/images/scientific_track_visual_1796028304179.jpg')
    : assetUrl('src/assets/images/literary_track_visual_1796028304759.jpg');

  const quickAccessItems: QuickAccessItem[] = [
    {
      title: 'الفصول والدروس',
      description: 'افتح المنهج واختر الفصل والدرس مباشرة',
      icon: BookOpen,
      tone: 'sky',
      count: `${trackChapters.length} فصل · ${trackLessons.length} درس`,
      anchorId: 'track-chapters-heading',
    },
    {
      title: 'الفيديوهات التعليمية',
      description: 'شاهد الشروحات المرئية الخاصة بشعبتك',
      icon: Video,
      tone: 'teal',
      anchorId: 'track-videos-heading',
    },
    {
      title: 'الكتب والمذكرات والملخصات',
      description: 'كل الملفات والروابط المنشورة في مكتبة القسم',
      icon: BookMarked,
      tone: 'blue',
      count: `${trackResources.length} مورد`,
      anchorId: 'track-resources-heading',
    },
    {
      title: 'المشاريع والتكليفات الورقية',
      description: 'الأسئلة والتطبيقات المطلوب تجهيزها ورقياً',
      icon: ClipboardList,
      tone: 'emerald',
      count: `${trackProjects.length} تكليف`,
      anchorId: 'track-projects-heading',
    },
    {
      title: 'الإشعارات والإعلانات',
      description: 'تابع مواعيد الامتحانات والتنبيهات والتعليمات',
      icon: Bell,
      tone: 'amber',
      count: `${trackNotifications.length} إعلان · ${unreadTrackNotifications} غير مقروء`,
      anchorId: 'track-notifications-heading',
    },
    {
      title: 'الامتحانات الشهرية',
      description: 'انتقل إلى بوابة الامتحانات الدورية',
      icon: CalendarDays,
      tone: 'violet',
      anchorId: 'track-assessments-heading',
    },
    ...(isScientific ? [
      {
        title: 'مذكرة الأسئلة',
        description: 'افتح مذكرة أسئلة القسم العلمي',
        icon: FileText,
        tone: 'indigo' as const,
        anchorId: 'track-resources-heading',
      },
      {
        title: 'المراجعة والاختبارات التفاعلية',
        description: 'تدرب على الأسئلة واختبر فهمك',
        icon: ClipboardCheck,
        tone: 'rose' as const,
        anchorId: 'track-assessments-heading',
      },
    ] : []),
  ];

  // Strong, distinct colors make every destination obvious at first glance.
  const quickAccessToneClasses: Record<QuickAccessItem['tone'], {
    card: string;
    icon: string;
    accent: string;
    title: string;
    description: string;
    count: string;
  }> = {
    sky: {
      card: 'border-2 border-sky-400 border-r-[6px] border-r-sky-700 bg-sky-100 shadow-[0_5px_18px_rgba(14,165,233,0.16)] hover:border-sky-500 hover:bg-sky-200 dark:border-sky-700 dark:border-r-sky-500 dark:bg-sky-950/60 dark:hover:bg-sky-900/80',
      icon: 'bg-sky-700 text-white shadow-sm', accent: 'bg-sky-600', title: 'text-sky-950 dark:text-white', description: 'text-sky-900 dark:text-sky-100', count: 'border-sky-300 bg-white/90 text-sky-950 dark:border-sky-700 dark:bg-sky-900 dark:text-sky-100',
    },
    teal: {
      card: 'border-2 border-teal-400 border-r-[6px] border-r-teal-700 bg-teal-100 shadow-[0_5px_18px_rgba(13,148,136,0.16)] hover:border-teal-500 hover:bg-teal-200 dark:border-teal-700 dark:border-r-teal-500 dark:bg-teal-950/60 dark:hover:bg-teal-900/80',
      icon: 'bg-teal-700 text-white shadow-sm', accent: 'bg-teal-600', title: 'text-teal-950 dark:text-white', description: 'text-teal-900 dark:text-teal-100', count: 'border-teal-300 bg-white/90 text-teal-950 dark:border-teal-700 dark:bg-teal-900 dark:text-teal-100',
    },
    emerald: {
      card: 'border-2 border-emerald-400 border-r-[6px] border-r-emerald-700 bg-emerald-100 shadow-[0_5px_18px_rgba(16,185,129,0.16)] hover:border-emerald-500 hover:bg-emerald-200 dark:border-emerald-700 dark:border-r-emerald-500 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80',
      icon: 'bg-emerald-700 text-white shadow-sm', accent: 'bg-emerald-600', title: 'text-emerald-950 dark:text-white', description: 'text-emerald-900 dark:text-emerald-100', count: 'border-emerald-300 bg-white/90 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-900 dark:text-emerald-100',
    },
    violet: {
      card: 'border-2 border-violet-400 border-r-[6px] border-r-violet-700 bg-violet-100 shadow-[0_5px_18px_rgba(139,92,246,0.16)] hover:border-violet-500 hover:bg-violet-200 dark:border-violet-700 dark:border-r-violet-500 dark:bg-violet-950/60 dark:hover:bg-violet-900/80',
      icon: 'bg-violet-700 text-white shadow-sm', accent: 'bg-violet-600', title: 'text-violet-950 dark:text-white', description: 'text-violet-900 dark:text-violet-100', count: 'border-violet-300 bg-white/90 text-violet-950 dark:border-violet-700 dark:bg-violet-900 dark:text-violet-100',
    },
    amber: {
      card: 'border-2 border-amber-400 border-r-[6px] border-r-amber-700 bg-amber-100 shadow-[0_5px_18px_rgba(245,158,11,0.16)] hover:border-amber-500 hover:bg-amber-200 dark:border-amber-700 dark:border-r-amber-500 dark:bg-amber-950/60 dark:hover:bg-amber-900/80',
      icon: 'bg-amber-700 text-white shadow-sm', accent: 'bg-amber-600', title: 'text-amber-950 dark:text-white', description: 'text-amber-900 dark:text-amber-100', count: 'border-amber-300 bg-white/90 text-amber-950 dark:border-amber-700 dark:bg-amber-900 dark:text-amber-100',
    },
    blue: {
      card: 'border-2 border-blue-400 border-r-[6px] border-r-blue-700 bg-blue-100 shadow-[0_5px_18px_rgba(59,130,246,0.16)] hover:border-blue-500 hover:bg-blue-200 dark:border-blue-700 dark:border-r-blue-500 dark:bg-blue-950/60 dark:hover:bg-blue-900/80',
      icon: 'bg-blue-700 text-white shadow-sm', accent: 'bg-blue-600', title: 'text-blue-950 dark:text-white', description: 'text-blue-900 dark:text-blue-100', count: 'border-blue-300 bg-white/90 text-blue-950 dark:border-blue-700 dark:bg-blue-900 dark:text-blue-100',
    },
    indigo: {
      card: 'border-2 border-indigo-400 border-r-[6px] border-r-indigo-700 bg-indigo-100 shadow-[0_5px_18px_rgba(99,102,241,0.16)] hover:border-indigo-500 hover:bg-indigo-200 dark:border-indigo-700 dark:border-r-indigo-500 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80',
      icon: 'bg-indigo-700 text-white shadow-sm', accent: 'bg-indigo-600', title: 'text-indigo-950 dark:text-white', description: 'text-indigo-900 dark:text-indigo-100', count: 'border-indigo-300 bg-white/90 text-indigo-950 dark:border-indigo-700 dark:bg-indigo-900 dark:text-indigo-100',
    },
    rose: {
      card: 'border-2 border-rose-400 border-r-[6px] border-r-rose-700 bg-rose-100 shadow-[0_5px_18px_rgba(244,63,94,0.16)] hover:border-rose-500 hover:bg-rose-200 dark:border-rose-700 dark:border-r-rose-500 dark:bg-rose-950/60 dark:hover:bg-rose-900/80',
      icon: 'bg-rose-700 text-white shadow-sm', accent: 'bg-rose-600', title: 'text-rose-950 dark:text-white', description: 'text-rose-900 dark:text-rose-100', count: 'border-rose-300 bg-white/90 text-rose-950 dark:border-rose-700 dark:bg-rose-900 dark:text-rose-100',
    },
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Track Hero Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
          <div
            className={`text-xs font-bold ${
              isScientific ? 'text-sky-700 dark:text-sky-400' : 'text-teal-700 dark:text-teal-400'
            }`}
          >
            الصف الثالث الثانوي · بيانات معزولة بالكامل لهذا القسم
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0F2942] dark:text-white text-balance">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {description}
          </p>

        </div>

        <div className="lg:col-span-5 min-h-[220px] bg-slate-100 dark:bg-slate-800">
          <SafeImage src={visualSrc} alt={title} fallbackTitle={title} />
        </div>
      </section>

      {/* One-screen section dashboard: core destinations and recent content are visible immediately. */}
      <section className="space-y-4" aria-labelledby="section-dashboard-heading">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 id="section-dashboard-heading" className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2942] dark:text-white">
              كل ما تحتاجه في مكان واحد
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              اختر الخدمة مباشرة من هنا؛ لا تحتاج إلى البحث في قوائم متعددة.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">لوحة {isScientific ? 'القسم العلمي' : 'القسم الأدبي'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {quickAccessItems.map((item) => {
            const Icon = item.icon;
            const tone = quickAccessToneClasses[item.tone];
            const content = (
              <>
                <span className={`absolute inset-x-0 top-0 h-1.5 ${tone.accent}`} aria-hidden="true" />
                <div className="flex items-start gap-3 pt-1">
                  <span className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ${tone.icon}`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-extrabold text-base sm:text-lg leading-7 ${tone.title}`}>{item.title}</span>
                    <span className={`mt-1 block text-sm leading-6 ${tone.description}`}>{item.description}</span>
                  </span>
                  <ArrowLeft className={`w-4 h-4 shrink-0 mt-1 ${tone.title}`} aria-hidden="true" />
                </div>
                {item.count && (
                  <span className={`mt-3 inline-flex self-start rounded-full border px-3 py-1 text-xs font-extrabold ${tone.count}`}>
                    {item.count}
                  </span>
                )}
              </>
            );

            const className = `relative flex min-h-[146px] flex-col overflow-hidden rounded-2xl p-4 text-right shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 dark:focus-visible:ring-sky-800 ${tone.card}`;
            return item.to ? (
              <Link key={item.title} to={item.to} className={className}>{content}</Link>
            ) : (
              <button key={item.title} type="button" onClick={() => item.anchorId && scrollToSection(item.anchorId)} className={className}>
                {content}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4" aria-label="أحدث ما نُشر في القسم">
        <div id="track-notifications-heading" className="scroll-mt-24 rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-100 dark:bg-amber-950/40 p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">آخر الإعلانات والتنبيهات</h2>
            </div>
            <Link to="/notifications" className="text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline whitespace-nowrap">كل الإعلانات</Link>
          </div>
          {recentNotifications.length > 0 ? (
            <div className="space-y-2">
              {recentNotifications.map((item) => (
                <Link key={item.id} to="/notifications" className="block rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 p-3 hover:bg-amber-200 dark:hover:bg-amber-900/70 hover:shadow-sm transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{item.title}</span>
                    {!readNotificationIds.includes(item.id) && <span className="shrink-0 rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-extrabold text-white">جديد</span>}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 line-clamp-2">{item.body}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-white/80 dark:bg-slate-900/60 p-4 text-sm text-slate-600 dark:text-slate-300">لا توجد إعلانات جديدة لهذا القسم حالياً.</p>
          )}
        </div>

        <div id="track-projects-heading" className="scroll-mt-24 rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-100 dark:bg-emerald-950/40 p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">أحدث المشاريع والتكليفات</h2>
            </div>
            <Link to={`/activities?track=${track}`} className="text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:underline whitespace-nowrap">كل التكليفات</Link>
          </div>
          {recentProjects.length > 0 ? (
            <div className="space-y-2">
              {recentProjects.map((project) => (
                <Link key={project.id} to={`/activities?track=${track}`} className="block rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 p-3 hover:bg-emerald-200 dark:hover:bg-emerald-900/70 hover:shadow-sm transition-colors">
                  <span className="block font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{project.title}</span>
                  {project.instructions && <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-300 line-clamp-2">{project.instructions}</span>}
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-white/80 dark:bg-slate-900/60 p-4 text-sm text-slate-600 dark:text-slate-300">لا توجد تكليفات منشورة لهذا القسم حالياً.</p>
          )}
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>الفصول الدراسية</span>
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {trackChapters.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>الدروس المنشورة</span>
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {trackLessons.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>الكتب والمذكرات والملفات</span>
            <FileText className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {trackResources.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>الأنشطة التفاعلية</span>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {trackActivities.length}
          </div>
        </div>
      </section>

      {/* Track resources library: independent from chapters so all published books and memos are easy to find. */}
      <section className="space-y-5" aria-labelledby="track-resources-heading">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 id="track-resources-heading" className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] dark:text-white">
              مكتبة الكتب والمذكرات والملفات
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              الروابط التي ينشرها المعلم لطلاب {isScientific ? 'القسم العلمي' : 'القسم الأدبي'}.
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{trackResources.length} مورد منشور</span>
        </div>

        {trackResources.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trackResources.map((resource) => {
              const resourceLabel = resource.resourceType === 'book'
                ? 'كتاب'
                : resource.resourceType === 'question_bank'
                  ? 'مذكرة أسئلة'
                  : resource.resourceType === 'other'
                    ? 'ملف تعليمي'
                    : 'ملخص';
              const relatedChapter = resource.chapterId
                ? chapters.find((chapter) => chapter.id === resource.chapterId)?.title
                : undefined;
              const resourceCreatedAt = resource.createdAt ? new Date(resource.createdAt).getTime() : NaN;
              const resourceAge = Date.now() - resourceCreatedAt;
              const isNewResource = Number.isFinite(resourceCreatedAt)
                && resourceAge >= 0
                && resourceAge <= 14 * 24 * 60 * 60 * 1000;

              return (
                <a
                  key={resource.id}
                  href={resource.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex min-h-[184px] flex-col rounded-2xl border-2 border-sky-300 dark:border-sky-700 bg-sky-100 dark:bg-sky-950/50 p-5 shadow-sm hover:border-sky-500 dark:hover:border-sky-400 hover:bg-sky-200/90 dark:hover:bg-sky-900/70 hover:shadow-lg hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 dark:focus-visible:ring-sky-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/90 dark:bg-sky-900 text-sky-700 dark:text-sky-200 flex items-center justify-center shadow-sm">
                      <FileText className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {isNewResource && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          جديد
                        </span>
                      )}
                      <span className="rounded-full border border-sky-300 dark:border-sky-700 bg-sky-200 dark:bg-sky-900 px-3 py-1 text-[11px] font-bold text-sky-900 dark:text-sky-100">
                        {resourceLabel}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-base font-extrabold text-sky-950 dark:text-white">{resource.title}</h3>
                  {resource.description && (
                    <p className="mt-1 text-sm leading-7 text-slate-700 dark:text-slate-200 line-clamp-2">{resource.description}</p>
                  )}
                  {relatedChapter && <p className="mt-2 text-[11px] font-semibold text-sky-800 dark:text-sky-200">{relatedChapter}</p>}
                  <div className="mt-auto pt-4 flex items-center gap-2 text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>اضغط لفتح الكتاب أو تنزيل المذكرة</span>
                    <ArrowLeft className="mr-auto w-4 h-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-7 text-center">
            <FileText className="w-8 h-8 mx-auto text-slate-400" aria-hidden="true" />
            <p className="mt-2 font-bold text-slate-800 dark:text-white">لم تُنشر كتب أو مذكرات لهذا القسم بعد</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">ستظهر هنا تلقائياً الروابط التي يضيفها المعلم من لوحة التحكم ضمن «الملخصات والملفات».</p>
          </div>
        )}
      </section>

      {/* The video library is embedded on this page so students can see lessons without another navigation step. */}
      <section id="track-videos-heading" className="space-y-4 scroll-mt-24" aria-labelledby="track-videos-title">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 id="track-videos-title" className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2942] dark:text-white">فيديوهات القسم التعليمية</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">تظهر مكتبة الفيديوهات الخاصة بشعبتك هنا مباشرة.</p>
          </div>
          <a href={isScientific ? externalLinks.scientificVideosUrl : externalLinks.literaryVideosUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-sky-400 bg-sky-100 px-4 py-3 text-base font-extrabold text-sky-950 shadow-sm hover:bg-sky-200 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-100 dark:hover:bg-sky-900/80 sm:w-auto sm:text-sm">فتح مكتبة الفيديوهات في صفحة مستقلة</a>
        </div>
        {(isScientific ? externalLinks.scientificVideosUrl : externalLinks.literaryVideosUrl) ? (
          <div className="overflow-hidden rounded-2xl border-2 border-sky-200 bg-white shadow-sm dark:border-sky-900 dark:bg-slate-900">
            <iframe
              src={isScientific ? externalLinks.scientificVideosUrl : externalLinks.literaryVideosUrl}
              title={`فيديوهات ${isScientific ? 'القسم العلمي' : 'القسم الأدبي'}`}
              className="h-[72vh] min-h-[560px] w-full border-0 sm:h-[760px] sm:min-h-[680px]"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-base text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">لم يُضف رابط فيديوهات هذا القسم بعد.</div>
        )}
      </section>

      {/* Keep external assessment apps safe to launch, but expose both destinations directly from the section dashboard. */}
      <section id="track-assessments-heading" className="scroll-mt-24 space-y-4" aria-labelledby="track-assessments-title">
        <div>
          <h2 id="track-assessments-title" className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2942] dark:text-white">الاختبارات والتقييم</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">بوابات الاختبار والمراجعة الخاصة بالقسم. ستفتح في صفحة مستقلة حتى لا يبدأ الاختبار بالخطأ أثناء تصفح المنصة.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isScientific && externalLinks.quizzesReviewUrl && (
            <a href={externalLinks.quizzesReviewUrl} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border-2 border-teal-200 bg-teal-50 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:bg-teal-100 hover:shadow-md dark:border-teal-900 dark:bg-teal-950/30 dark:hover:bg-teal-950/60">
              <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200"><ClipboardCheck className="h-6 w-6" /></span><div><h3 className="text-lg font-extrabold text-slate-900 dark:text-white">الاختبارات والمراجعة التفاعلية</h3><p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">تدرب على الأسئلة وراجع ما تعلمته.</p></div></div>
              <span className="mt-4 inline-flex rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-bold text-white group-hover:bg-teal-800 dark:bg-teal-600 dark:group-hover:bg-teal-500">ابدأ المراجعة</span>
            </a>
          )}
          {externalLinks.monthlyExamsUrl && (
            <a href={externalLinks.monthlyExamsUrl} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border-2 border-violet-200 bg-violet-50 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-100 hover:shadow-md dark:border-violet-900 dark:bg-violet-950/30 dark:hover:bg-violet-950/60">
              <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200"><CalendarDays className="h-6 w-6" /></span><div><h3 className="text-lg font-extrabold text-slate-900 dark:text-white">الامتحانات الشهرية</h3><p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">انتقل إلى بوابة الامتحانات الشهرية الخاصة بالمنصة.</p></div></div>
              <span className="mt-4 inline-flex rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-bold text-white group-hover:bg-violet-800 dark:bg-violet-600 dark:group-hover:bg-violet-500">دخول الامتحانات</span>
            </a>
          )}
        </div>
      </section>

      {/* Chapters & Lessons Area */}
      <section id="track-chapters-heading" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] dark:text-white">فهرس الفصول والدروس</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">تظهر دروس الفصول هنا مباشرة. يمكنك طي أي فصل عند الحاجة، أو البحث عن درس محدد.</p>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={lessonSearch} onChange={(event) => setLessonSearch(event.target.value)} placeholder="ابحث عن درس في هذا القسم..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-3 pr-10 pl-10 text-sm text-slate-900 dark:text-white outline-none focus:border-sky-500" />
            {lessonSearch && <button type="button" onClick={() => setLessonSearch('')} aria-label="مسح البحث" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>}
          </div>
        </div>

        {trackChapters.length === 0 ? (
          <EmptyFirebaseSection
            title={`لا توجد فصول منشورة بعد في ${isScientific ? 'القسم العلمي' : 'القسم الأدبي'}`}
            description={`تم ربط القسم بقاعدة بيانات lessons-65787 (المسار platform/chapters و platform/lessons). فور إضافة فصول ${
              isScientific ? 'القسم العلمي' : 'القسم الأدبي'
            } من لوحة المعلم ستظهر هنا تلقائياً دون أي تداخل مع القسم الآخر.`}
          />
        ) : visibleLessons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2"><Search className="w-8 h-8 mx-auto text-slate-400" /><h3 className="font-bold text-slate-800 dark:text-white">لا توجد نتائج مطابقة</h3><p className="text-sm text-slate-500 dark:text-slate-400">جرّب كتابة جزء آخر من عنوان الدرس.</p></div>
        ) : (
          <div className="space-y-4">
            {trackChapters.filter((chapter) => !normalizedSearch || visibleLessons.some((lesson) => lesson.chapterId === chapter.id)).map((chapter) => {
              const chapterLessons = visibleLessons.filter((l) => l.chapterId === chapter.id);
              const isOpen = Boolean(normalizedSearch) || !collapsedChapterIds.includes(chapter.id);

              return (
                <div
                  key={chapter.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setCollapsedChapterIds((prev) =>
                      prev.includes(chapter.id)
                        ? prev.filter((id) => id !== chapter.id)
                        : [...prev, chapter.id],
                    )}
                    className="w-full text-right p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                        الفصل {chapter.order} · {chapterLessons.length} دروس
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                        {chapter.title}
                      </h3>
                      {chapter.description && (
                        <p className="text-base leading-7 text-slate-600 dark:text-slate-300">
                          {chapter.description}
                        </p>
                      )}
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 bg-slate-50/50 dark:bg-slate-950/30">
                      {chapterLessons.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          لا توجد دروس منشورة في هذا الفصل بعد.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {chapterLessons.map((lesson) => (
                            <Link
                              key={lesson.id}
                              to={`/lesson/${track}/${lesson.id}`}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3 hover:border-sky-500 transition-colors"
                            >
                              <div className="space-y-1 min-w-0">
                                <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                                  الدرس {lesson.order}
                                </span>
                                <div className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                                  {lesson.title}
                                </div>
                                <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  {lesson.videoUrl && <span className="inline-flex items-center gap-1"><PlayCircle className="w-3 h-3" /> فيديو</span>}
                                  {lesson.summaryText && <span className="inline-flex items-center gap-1"><FileText className="w-3 h-3" /> ملخص</span>}
                                  {lesson.activityId && <span className="inline-flex items-center gap-1"><Sparkles className="w-3 h-3" /> نشاط</span>}
                                </div>
                              </div>
                              <ArrowLeft className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
