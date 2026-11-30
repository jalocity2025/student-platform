import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  PlayCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { usePlatform } from '../context/PlatformContext';
import { NOTIFICATION_TYPE_LABELS, PLATFORM_IDENTITY } from '../config/platformLinks';
import { assetUrl } from '../utils/assetUrl';

type DynamicTab = 'lessons' | 'summaries' | 'activities';

export function HomePage() {
  const {
    notifications,
    schoolActivities,
    lessons,
    summaries,
    activities,
    markNotificationAsRead,
  } = usePlatform();

  const [activeContentTab, setActiveContentTab] = useState<DynamicTab>('lessons');

  const latestNotifications = notifications.filter((n) => n.status === 'active').slice(0, 4);
  const latestLessons = lessons.filter((l) => l.isPublished).slice(0, 4);
  const latestSummaries = summaries.filter((s) => s.isPublished).slice(0, 4);
  const latestActivities = activities.filter((a) => a.isPublished).slice(0, 4);
  const latestSchoolActivities = schoolActivities.filter((a) => a.isPublished).slice(0, 3);

  return (
    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {/* Hero Section */}
      <section className="bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
                <span>{PLATFORM_IDENTITY.schoolName}</span>
                <span aria-hidden="true">·</span>
                <span>{PLATFORM_IDENTITY.country}</span>
                <span aria-hidden="true">·</span>
                <span>{PLATFORM_IDENTITY.grade}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F2942] dark:text-white leading-[1.25] text-balance">
                {PLATFORM_IDENTITY.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {PLATFORM_IDENTITY.heroSubtitle}
              </p>

              <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                «{PLATFORM_IDENTITY.slogan}» — إشراف أ. {PLATFORM_IDENTITY.teacherName}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/scientific"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  <span>القسم العلمي</span>
                </Link>

                <Link
                  to="/literary"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                  <span>القسم الأدبي</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-64 sm:h-80 lg:h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <SafeImage
                  src={assetUrl('src/assets/images/hero_it_learning_1796028303988.jpg')}
                  alt="بيئة تعلم مادة تقنية المعلومات لطلاب الصف الثالث الثانوي"
                  fallbackTitle={PLATFORM_IDENTITY.name}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scientific vs Literary Tracks */}
      <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
              المسارات الدراسية المعتمدة
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              فصل تام بين منهج القسم العلمي ومنهج القسم الأدبي لضمان تركيز الطالب على مقرره بدقة.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <SafeImage
                  src={assetUrl('src/assets/images/scientific_track_visual_1796028304179.jpg')}
                  alt="منهج تقنية المعلومات للقسم العلمي"
                  fallbackTitle="القسم العلمي"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    الثالث الثانوي · المسار العلمي
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    القسم العلمي
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    يضم فصول المنهج العلمي، شرح الدروس، الملخصات، الأنشطة التفاعلية، ومذكرة الأسئلة وبنك الاختبارات والمراجعة.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/scientific"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <span>الدخول للقسم العلمي</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/videos?track=scientific"
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    <span>فيديوهات العلمي</span>
                  </Link>
                </div>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <SafeImage
                  src={assetUrl('src/assets/images/literary_track_visual_1796028304759.jpg')}
                  alt="منهج تقنية المعلومات للقسم الأدبي"
                  fallbackTitle="القسم الأدبي"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    الثالث الثانوي · المسار الأدبي
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    القسم الأدبي
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    بوابة مستقلة لطلاب القسم الأدبي تضم فهرس الفصول، شروحات الدروس المبسطة، الملخصات، الفيديوهات، والأنشطة التفاعلية.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/literary"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <span>الدخول للقسم الأدبي</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/videos?track=literary"
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>فيديوهات الأدبي</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Integrated Portals */}
      <section className="py-12 sm:py-16 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
              بوابات المراجعة والاختبارات والفيديوهات
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              وصول موحد وسريع إلى صفحات الفيديوهات، تطبيق المراجعة، الامتحانات الشهرية، ومذكرة الأسئلة.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/videos"
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 space-y-3 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-[#0F2942] dark:bg-sky-600 text-white flex items-center justify-center">
                <PlayCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                أحدث الفيديوهات
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                بوابة مستقلة لفيديوهات القسم العلمي وفيديوهات القسم الأدبي.
              </p>
            </Link>

            <Link
              to="/question-bank"
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 space-y-3 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-sky-700 dark:bg-sky-500 text-white flex items-center justify-center">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                مذكرة الأسئلة (العلمي)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                مذكرة أسئلة تقنية المعلومات للثالث العلمي مع إمكانية العرض والتحميل.
              </p>
            </Link>

            <Link
              to="/quizzes"
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 space-y-3 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-indigo-700 dark:bg-indigo-500 text-white flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                الاختبارات والمراجعة
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                تطبيق تفاعلي لأسئلة واختبارات ومراجعة الصف الثالث العلمي.
              </p>
            </Link>

            <Link
              to="/exams"
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 space-y-3 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                الامتحانات الشهرية
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                بوابة الدخول إلى الامتحانات الشهرية المعتمدة لمتابعة التقييم الدوري.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Notifications & Dynamic Curriculum Feed */}
      <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          {/* Latest Notifications */}
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-[#0F2942] dark:text-sky-400" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] dark:text-white">
                  أحدث الإشعارات والإعلانات
                </h2>
              </div>
              <Link
                to="/notifications"
                className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
              >
                عرض الكل
              </Link>
            </div>

            {latestNotifications.length === 0 ? (
              <EmptyFirebaseSection
                title="لا توجد إشعارات منشورة حالياً"
                description="يتم جلب الإشعارات مباشرة من قاعدة بيانات Firebase Realtime Database."
                actionLabel="صفحة الإشعارات"
                actionTo="/notifications"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {latestNotifications.map((notif) => (
                  <article
                    key={notif.id}
                    onClick={() => markNotificationAsRead(notif.id)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sky-700 dark:text-sky-400">
                          {NOTIFICATION_TYPE_LABELS[notif.type]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {notif.targetSection === 'all'
                            ? 'جميع الطلاب'
                            : notif.targetSection === 'scientific'
                              ? 'القسم العلمي'
                              : 'القسم الأدبي'}
                        </span>
                        {notif.publishedDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{notif.publishedDate}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {notif.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {notif.body}
                      </p>
                    </div>

                    {notif.linkUrl && (
                      <div className="pt-2">
                        <a
                          href={notif.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-sky-400 hover:underline"
                        >
                          <span>فتح الرابط المرتبط</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Latest Lessons / Summaries / Interactive Activities Tabs */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-[#0F2942] dark:text-sky-400" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] dark:text-white">
                  أحدث المحتوى التعليمي
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
                <button
                  type="button"
                  onClick={() => setActiveContentTab('lessons')}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeContentTab === 'lessons'
                      ? 'bg-white dark:bg-slate-800 text-[#0F2942] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  أحدث الدروس
                </button>
                <button
                  type="button"
                  onClick={() => setActiveContentTab('summaries')}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeContentTab === 'summaries'
                      ? 'bg-white dark:bg-slate-800 text-[#0F2942] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  أحدث الملخصات
                </button>
                <button
                  type="button"
                  onClick={() => setActiveContentTab('activities')}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeContentTab === 'activities'
                      ? 'bg-white dark:bg-slate-800 text-[#0F2942] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  الأنشطة التفاعلية
                </button>
              </div>
            </div>

            {activeContentTab === 'lessons' &&
              (latestLessons.length === 0 ? (
                <EmptyFirebaseSection
                  title="لا توجد دروس منشورة بعد في المسار الجديد"
                  description="المسار platform/lessons في مشروع lessons-65787 جاهز لاستقبال الدروس بمجرد إضافتها من لوحة تحكم المعلم."
                  actionLabel="فتح لوحة المعلم"
                  actionTo="/admin"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {latestLessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      to={`/lesson/${lesson.sectionId}/${lesson.id}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-500 transition-colors space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {lesson.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              ))}

            {activeContentTab === 'summaries' &&
              (latestSummaries.length === 0 ? (
                <EmptyFirebaseSection
                  title="لا توجد ملخصات منشورة بعد"
                  description="تظهر هنا ملخصات الدروس وملفات PDF المرفوعة من لوحة المعلم لكل من القسم العلمي والأدبي."
                  actionLabel="فتح لوحة المعلم"
                  actionTo="/admin"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {latestSummaries.map((sum) => (
                    <div
                      key={sum.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                    >
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {sum.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {sum.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{sum.description}</p>
                    </div>
                  ))}
                </div>
              ))}

            {activeContentTab === 'activities' &&
              (latestActivities.length === 0 ? (
                <EmptyFirebaseSection
                  title="لا توجد أنشطة تفاعلية منشورة بعد"
                  description="محرك الأنشطة التفاعلية (اختيار من متعدد، صح وخطأ، أكمل الفراغ، مطابقة، ترتيب، بطاقات) جاهز لتشغيل أنشطة كل درس فور إضافتها."
                  actionLabel="فتح لوحة المعلم"
                  actionTo="/admin"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {latestActivities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {act.sectionId === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'} ·{' '}
                        {act.questions.length} فقرات
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {act.title}
                      </h3>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* School Activities Spotlight */}
      <section className="py-12 sm:py-16 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[240px]">
              <SafeImage
                src={assetUrl('src/assets/images/school_activities_banner_1796028305321.jpg')}
                alt="النشاطات المدرسية والتقنية في ثانوية صلاح الدين جالو"
                fallbackTitle="النشاطات المدرسية"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>النشاطات العلمية والثقافية والتقنية · {PLATFORM_IDENTITY.schoolName}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white text-balance">
                النشاطات المدرسية ومشاركات الطلاب
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                متابعة المسابقات والمعارض التقنية والمشاركات الطلابية والتقارير المصورة فور إضافتها من قبل المعلم.
                {latestSchoolActivities.length > 0 && ` (${latestSchoolActivities.length} نشاطات حديثة متاحة)`}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/activities"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>تصفح النشاطات المدرسية</span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span>التعريف بالمنصة</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
