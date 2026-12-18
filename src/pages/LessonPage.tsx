
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronLeft, ClipboardCheck,
  Download, ExternalLink, FileText, Image as ImageIcon, PlayCircle, RotateCcw, X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { TrackId } from '../types/platform';
import { ActivityEngine } from '../components/ActivityEngine';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { resolveAssetUrl } from '../utils/assetUrl';

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const listId = parsed.searchParams.get('list');

    if ((host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') && listId && parsed.pathname === '/playlist') {
      return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0&playsinline=1`;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const id = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
      if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1`;
      if (listId) return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0&playsinline=1`;
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1` : null;
    }
  } catch {
    return null;
  }
  return null;
}

/** نسخة WebP خفيفة من الإنفوجراف لفتح سريع على الهاتف؛ الأصلية تبقى للتنزيل والتكبير. */
function webpVariantUrl(imagePath: string): string | null {
  const path = imagePath.trim();
  if (!path || /^(https?:|data:|blob:)/i.test(path)) return null;
  const clean = path.replace(/^\//, '').replace(/^student-platform(-test)?\//, '');
  const match = clean.match(/^(.*images\/)lessons\/([^/]+)\.png$/i);
  if (!match) return null;
  return resolveAssetUrl(`${match[1]}lessons-webp/${encodeURIComponent(match[2])}.webp`);
}

const PROGRESS_KEY = 'it-platform-lesson-progress-v1';

function readCompletedLessons(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function LessonPage() {
  const { track, lessonId } = useParams<{ track: string; lessonId: string }>();
  const validTrack: TrackId = track === 'literary' ? 'literary' : 'scientific';
  const { chapters, lessons, summaries, activities } = usePlatform();
  const [completedLessons, setCompletedLessons] = useState<string[]>(readCompletedLessons);
  const [activeSection, setActiveSection] = useState('explanation');
  const [activeInfographic, setActiveInfographic] = useState<string | null>(null);

  const trackLessons = useMemo(
    () => lessons.filter((item) => item.sectionId === validTrack && item.isPublished).sort((a, b) => a.order - b.order),
    [lessons, validTrack],
  );
  const currentIndex = trackLessons.findIndex((item) => item.id === lessonId);
  const lesson = currentIndex >= 0 ? trackLessons[currentIndex] : undefined;
  const prevLesson = currentIndex > 0 ? trackLessons[currentIndex - 1] : undefined;
  const nextLesson = currentIndex >= 0 && currentIndex < trackLessons.length - 1 ? trackLessons[currentIndex + 1] : undefined;
  const chapter = lesson ? chapters.find((item) => item.id === lesson.chapterId && item.sectionId === validTrack) : undefined;
  const chapterLessons = lesson ? trackLessons.filter((item) => item.chapterId === lesson.chapterId) : [];
  const lessonSummary = lesson ? summaries.find((item) => item.lessonId === lesson.id && item.sectionId === validTrack && item.isPublished) : undefined;
  const lessonActivity = lesson ? activities.find((item) => (item.id === lesson.activityId || item.lessonId === lesson.id) && item.sectionId === validTrack && item.isPublished) : undefined;
  const isCompleted = Boolean(lesson && completedLessons.includes(lesson.id));
  const youtubeEmbed = lesson?.videoUrl ? getYoutubeEmbedUrl(lesson.videoUrl) : null;

  useEffect(() => {
    if (lesson) setActiveSection('explanation');
    setActiveInfographic(null);
    window.scrollTo({ top: 0, left: 0 });
  }, [lesson?.id]);

  const toggleCompleted = () => {
    if (!lesson) return;
    setCompletedLessons((current) => {
      const next = current.includes(lesson.id) ? current.filter((id) => id !== lesson.id) : [...current, lesson.id];
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        /* local progress is optional */
      }
      return next;
    });
  };

  const jumpTo = (sectionId: string) => {
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!lesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <EmptyFirebaseSection
          title="الدرس غير متاح حالياً"
          description="هذا الدرس غير متاح حالياً. عد إلى قسمك واختر درساً آخر."
          actionLabel={validTrack === 'scientific' ? 'العودة للقسم العلمي' : 'العودة للقسم الأدبي'}
          actionTo={`/${validTrack}`}
        />
      </div>
    );
  }

  const sections = [
    { id: 'explanation', label: 'شرح الدرس', icon: BookOpen, show: Boolean(lesson.content) },
    { id: 'summary', label: 'الملخص', icon: FileText, show: Boolean(lesson.summaryText || lessonSummary) },
    { id: 'images', label: 'الصور التوضيحية', icon: ImageIcon, show: Boolean(lesson.infographicImages?.length) },
    { id: 'video', label: 'الفيديو', icon: PlayCircle, show: Boolean(lesson.videoUrl) },
    { id: 'activity', label: 'النشاط التفاعلي', icon: ClipboardCheck, show: Boolean(lessonActivity) },
    { id: 'resources', label: 'المرفقات', icon: Download, show: Boolean(lesson.attachments?.length) },
  ].filter((item) => item.show);

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 pb-12">
      <div className="bg-[#0b2138] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link to={`/${validTrack}`} className="hover:text-white">
              {validTrack === 'scientific' ? 'الشعبة العلمية' : 'الشعبة الأدبية'}
            </Link>
            <ChevronLeft className="w-3.5 h-3.5" />
            {chapter && (
              <>
                <span>{chapter.title}</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </>
            )}
            <span>الدرس {lesson.order}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs text-sky-100">
                <BookOpen className="w-3.5 h-3.5" />
                الصف الثالث الثانوي · {validTrack === 'scientific' ? 'الشعبة العلمية' : 'الشعبة الأدبية'}
              </div>
              <h1 className="font-display text-xl sm:text-3xl font-extrabold leading-tight">{lesson.title}</h1>
              <p className="text-sm text-slate-300">
                {chapter?.title || 'محتوى المنهج'} · الدرس {lesson.order} من {trackLessons.length}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleCompleted}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition-colors ${isCompleted ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-white text-[#0b2138] hover:bg-sky-50'}`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'تم إكمال الدرس' : 'تحديد الدرس كمكتمل'}
            </button>
          </div>

          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-sky-400 rounded-full transition-all"
              style={{
                width: `${Math.round((completedLessons.filter((id) => trackLessons.some((item) => item.id === id)).length / Math.max(trackLessons.length, 1)) * 100)}%`,
              }}
            />
          </div>
          <div className="text-[11px] text-slate-300">
            تقدمك على هذا الجهاز: {completedLessons.filter((id) => trackLessons.some((item) => item.id === id)).length} من {trackLessons.length} دروس
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <main className="min-w-0 space-y-5">
          {/* شرح الدرس: لون النص يتغير حسب الوضع مع الحفاظ على حجم الخط الأصلي */}
          {lesson.content && (
            <section
              id="explanation"
              className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">شرح الدرس</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">اقرأ الشرح بعناية ثم انتقل إلى الملخص والنشاط</p>
                </div>
              </div>

              <div
                className="lesson-reading-content whitespace-pre-line break-words font-semibold text-slate-950 dark:text-slate-100"
                style={{
                  fontSize: 'clamp(21px, 2.1vw, 24px)',
                  lineHeight: 2.05,
                  color: 'var(--lesson-text-color, #111827)',
                }}
              >
                {lesson.content}
              </div>
            </section>
          )}

          <nav
            className="sticky top-2 z-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur p-2 flex flex-wrap gap-2 shadow-sm"
            aria-label="أقسام الدرس"
          >
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => jumpTo(id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-extrabold transition-colors ${activeSection === id ? 'bg-[#123453] text-white dark:bg-sky-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          {(lesson.summaryText || lessonSummary) && (
            <section
              id="summary"
              className="scroll-mt-24 rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/80 dark:bg-sky-950/20 p-5 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">ملخص الدرس</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">أهم النقاط للمراجعة السريعة</p>
                </div>
              </div>

              {lesson.summaryText && (
                <div className="w-full rounded-xl border border-sky-100 dark:border-sky-900/70 bg-white/90 dark:bg-slate-900/80 p-4 sm:p-6">
                  <div
                    className="lesson-reading-content whitespace-pre-wrap break-words font-semibold text-slate-950 dark:text-slate-100"
                    style={{
                      fontSize: 'clamp(22px, 2.2vw, 25px)',
                      lineHeight: 2.05,
                      color: 'var(--lesson-text-color, #111827)',
                    }}
                  >
                    {lesson.summaryText}
                  </div>
                </div>
              )}

              {lessonSummary && (
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">{lessonSummary.title}</div>
                    {lessonSummary.description && <p className="text-xs text-slate-500 mt-1">{lessonSummary.description}</p>}
                  </div>
                  {lessonSummary.fileUrl && (
                    <a
                      href={lessonSummary.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#123453] dark:bg-sky-600 text-white px-4 py-2.5 text-xs font-bold"
                    >
                      <Download className="w-4 h-4" /> فتح ملف الملخص
                    </a>
                  )}
                </div>
              )}
            </section>
          )}

          {lesson.infographicImages && lesson.infographicImages.length > 0 && (
            <section
              id="images"
              className="scroll-mt-24 rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 shadow-sm dark:border-sky-900 dark:bg-slate-900 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    الصور والإنفوجرافات التعليمية
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">اضغط على الصورة لتكبيرها، أو نزّل النسخة الأصلية.</p>
                </div>
              </div>

              <div className="space-y-5">
                {lesson.infographicImages.map((imagePath, index) => {
                  const originalSrc = resolveAssetUrl(imagePath);
                  const imageSrc = webpVariantUrl(imagePath) ?? originalSrc;
                  const filename = imagePath.split('/').filter(Boolean).pop() || `lesson-image-${index + 1}`;

                  return (
                    <article key={`${imagePath}-${index}`} className="overflow-hidden rounded-xl border border-sky-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950">
                      <button
                        type="button"
                        onClick={() => setActiveInfographic(originalSrc)}
                        className="block w-full cursor-zoom-in rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
                        aria-label={`تكبير الصورة ${index + 1}`}
                      >
                        <img
                          src={imageSrc}
                          onError={(event) => {
                            const img = event.currentTarget;
                            if (!img.src.endsWith(originalSrc)) img.src = originalSrc;
                          }}
                          alt={`إنفوجراف الدرس ${index + 1}: ${lesson.title}`}
                          loading="lazy"
                          className="mx-auto block h-auto max-h-none w-full object-contain"
                        />
                      </button>
                      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">الصورة التوضيحية {index + 1}</span>
                        <a
                          href={originalSrc}
                          download={filename}
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-bold text-white hover:bg-sky-800"
                        >
                          <Download className="h-4 w-4" /> تنزيل الصورة
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {lesson.videoUrl && (
            <section id="video" className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
                    <PlayCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">شرح الفيديو</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">المصدر: مكتبة الفيديوهات التعليمية</p>
                  </div>
                </div>
                <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline">
                  <ExternalLink className="w-4 h-4" /> فتح الرابط الأصلي
                </a>
              </div>

              {youtubeEmbed ? (
                <div className="aspect-video rounded-xl overflow-hidden bg-slate-950">
                  <iframe
                    src={youtubeEmbed}
                    title={`فيديو: ${lesson.title}`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 p-6 text-center space-y-3">
                  <PlayCircle className="w-10 h-10 mx-auto text-rose-500" />
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    هذا الرابط يشير إلى صفحة مكتبة الفيديوهات أو مصدر خارجي، وليس رابط فيديو YouTube مباشر.
                  </p>
                  <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white">
                    <PlayCircle className="w-4 h-4" /> مشاهدة الفيديوهات
                  </a>
                </div>
              )}
            </section>
          )}

          {lessonActivity && (
            <section id="activity" className="scroll-mt-24 space-y-3">
              <div className="flex items-center gap-3 px-1">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 flex items-center justify-center">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">اختبر فهمك</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">نشاط تفاعلي مرتبط بهذا الدرس</p>
                </div>
              </div>
              <ActivityEngine activity={lessonActivity} />
            </section>
          )}

          {lesson.attachments && lesson.attachments.length > 0 && (
            <section id="resources" className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">ملفات ومرفقات الدرس</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">مواد إضافية تساعدك على المذاكرة</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {lesson.attachments.map((file, index) => (
                  <a
                    key={`${file.url}-${index}`}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:border-sky-400 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span className="min-w-0 flex-1 text-sm font-bold text-slate-800 dark:text-slate-100">{file.title}</span>
                    <Download className="w-4 h-4 text-sky-600 shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <button
              type="button"
              onClick={toggleCompleted}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900"
            >
              <RotateCcw className="w-4 h-4" />
              {isCompleted ? 'إلغاء إكمال الدرس' : 'إنهاء الدرس'}
            </button>

            <div className="flex gap-2">
              {prevLesson && (
                <Link to={`/lesson/${validTrack}/${prevLesson.id}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                  <ArrowRight className="w-4 h-4" /> السابق
                </Link>
              )}
              {nextLesson && (
                <Link to={`/lesson/${validTrack}/${nextLesson.id}`} className="inline-flex items-center gap-2 rounded-xl bg-[#123453] dark:bg-sky-600 px-4 py-3 text-sm font-bold text-white">
                  التالي <ArrowLeft className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
          <section
            aria-labelledby="chapter-lessons-title"
            className="scroll-mt-24 rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4 shadow-sm dark:border-sky-900 dark:bg-slate-900 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="chapter-lessons-title" className="font-display text-lg font-extrabold text-slate-950 dark:text-white sm:text-xl">
                  دروس الفصل
                </h2>
                <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">
                  اختر درساً آخر من نفس الفصل متى أردت.
                </p>
              </div>
              <span className="rounded-full border border-sky-300 bg-white px-3 py-1 text-sm font-extrabold text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100">
                {chapterLessons.length} دروس
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {chapterLessons.map((item) => {
                const current = item.id === lesson.id;
                const done = completedLessons.includes(item.id);

                return (
                  <Link
                    key={item.id}
                    to={`/lesson/${validTrack}/${item.id}`}
                    aria-current={current ? 'page' : undefined}
                    className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-3 py-3 text-right transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                      current
                        ? 'border-sky-600 bg-sky-200 text-slate-950 shadow-sm dark:border-sky-500 dark:bg-sky-950 dark:text-white'
                        : 'border-sky-100 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-sky-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="shrink-0 text-emerald-700 dark:text-emerald-400">
                      {done ? <CheckCircle2 className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-slate-700 dark:text-slate-200">
                        الدرس {item.order}
                      </span>
                      <span className="block text-base font-extrabold leading-7 text-slate-950 dark:text-white">
                        {item.title}
                      </span>
                    </span>
                    {current && (
                      <span className="shrink-0 rounded-full bg-sky-700 px-2.5 py-1 text-xs font-extrabold text-white">
                        الدرس الحالي
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>

        </main>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#123453] to-[#176b78] p-5 text-white space-y-3">
            <div className="text-sm font-bold text-sky-100">واصل التعلم</div>
            <h3 className="font-display font-extrabold text-lg">خطوة صغيرة كل يوم تصنع فرقاً كبيراً</h3>
            <p className="text-sm font-bold text-white/90 leading-7">
              أكمل شرح الدرس، شاهد الفيديو، ثم جرّب النشاط التفاعلي لتثبيت المعلومات.
            </p>
            <Link to={`/${validTrack}`} className="inline-flex items-center gap-2 text-sm font-extrabold text-white hover:underline">
              العودة إلى فهرس الشعبة <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </aside>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          يُحفظ تقدم إكمال الدروس على هذا الجهاز فقط.
        </p>
      </div>

      {activeInfographic && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/95 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="عرض الصورة بالحجم الأصلي">
          <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-3">
            <span className="text-sm font-bold text-white">الصورة التوضيحية – {lesson.title}</span>
            <div className="flex items-center gap-2">
              <a href={activeInfographic} download className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-500">
                <Download className="h-4 w-4" /> تنزيل
              </a>
              <button
                type="button"
                onClick={() => setActiveInfographic(null)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-bold text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" /> إغلاق
              </button>
            </div>
          </div>
          <img
            src={activeInfographic}
            alt={`الصورة التوضيحية للدرس ${lesson.title}`}
            className="max-h-[calc(100vh-100px)] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
