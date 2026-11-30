import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  PlayCircle,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { TrackId } from '../types/platform';
import { ActivityEngine } from '../components/ActivityEngine';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const vid = parsed.searchParams.get('v');
      return vid ? `https://www.youtube.com/embed/${vid}` : null;
    }
    if (parsed.hostname === 'youtu.be') {
      const vid = parsed.pathname.replace('/', '');
      return vid ? `https://www.youtube.com/embed/${vid}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function LessonPage() {
  const { track, lessonId } = useParams<{ track: string; lessonId: string }>();
  const validTrack: TrackId = track === 'literary' ? 'literary' : 'scientific';

  const { chapters, lessons, summaries, activities } = usePlatform();

  // Strictly enforce track isolation: never display Scientific lessons in Literary or vice versa
  const trackLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.sectionId === validTrack && l.isPublished)
        .sort((a, b) => a.order - b.order),
    [lessons, validTrack],
  );

  const currentIndex = trackLessons.findIndex((l) => l.id === lessonId);
  const lesson = currentIndex >= 0 ? trackLessons[currentIndex] : undefined;
  const prevLesson = currentIndex > 0 ? trackLessons[currentIndex - 1] : undefined;
  const nextLesson =
    currentIndex >= 0 && currentIndex < trackLessons.length - 1
      ? trackLessons[currentIndex + 1]
      : undefined;

  const chapter = lesson
    ? chapters.find((c) => c.id === lesson.chapterId && c.sectionId === validTrack)
    : undefined;

  const lessonSummary = lesson
    ? summaries.find((s) => s.lessonId === lesson.id && s.sectionId === validTrack && s.isPublished)
    : undefined;

  const lessonActivity = lesson
    ? activities.find(
        (a) =>
          (a.id === lesson.activityId || a.lessonId === lesson.id) &&
          a.sectionId === validTrack &&
          a.isPublished,
      )
    : undefined;

  if (!lesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <EmptyFirebaseSection
          title="الدرس غير متاح حالياً"
          description="لم يتم العثور على هذا الدرس ضمن القسم المحدد في قاعدة البيانات."
          actionLabel={validTrack === 'scientific' ? 'العودة للقسم العلمي' : 'العودة للقسم الأدبي'}
          actionTo={`/${validTrack}`}
        />
      </div>
    );
  }

  const youtubeEmbed = lesson.videoUrl ? getYoutubeEmbedUrl(lesson.videoUrl) : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Breadcrumb & Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Link
            to={`/${validTrack}`}
            className="text-sky-700 dark:text-sky-400 hover:underline"
          >
            {validTrack === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
          </Link>
          {chapter && (
            <>
              <span aria-hidden="true">/</span>
              <span>{chapter.title}</span>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="tabular-nums">الدرس {lesson.order}</span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0F2942] dark:text-white text-balance">
          {lesson.title}
        </h1>
      </div>

      {/* 1. Lesson Explanation */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-sky-400">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <h2>شرح الدرس</h2>
        </div>
        <div className="text-base text-slate-700 dark:text-slate-200 leading-loose whitespace-pre-line">
          {lesson.content}
        </div>
      </section>

      {/* 2. Lesson Summary */}
      {(lesson.summaryText || lessonSummary) && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-sky-50/60 dark:bg-sky-950/20 p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-sky-400">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <h2>ملخص الدرس</h2>
          </div>
          {lesson.summaryText && (
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {lesson.summaryText}
            </p>
          )}
          {lessonSummary && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {lessonSummary.title}
              </div>
              {lessonSummary.fileUrl && (
                <a
                  href={lessonSummary.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F2942] dark:bg-sky-600 text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>فتح ملف الملخص</span>
                </a>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. Lesson Video */}
      {lesson.videoUrl && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-sky-400">
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <h2>الفيديو المرتبط بالدرس</h2>
            </div>
            <a
              href={lesson.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline"
            >
              <span>مشاهدة في نافذة مستقلة</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
          {youtubeEmbed && (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950">
              <iframe
                src={youtubeEmbed}
                title={`فيديو: ${lesson.title}`}
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          )}
        </section>
      )}

      {/* 4. Interactive Activity */}
      {lessonActivity && <ActivityEngine activity={lessonActivity} />}

      {/* 5. Lesson Attachments */}
      {lesson.attachments && lesson.attachments.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            ملفات الدرس ومرفقاته
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lesson.attachments.map((file, idx) => (
              <a
                key={`${file.url}-${idx}`}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 transition-colors"
              >
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {file.title}
                </span>
                <Download className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 6. Previous / Next Navigation */}
      <nav
        className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800"
        aria-label="التنقل بين الدروس"
      >
        {prevLesson ? (
          <Link
            to={`/lesson/${validTrack}/${prevLesson.id}`}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>الدرس السابق: {prevLesson.title}</span>
          </Link>
        ) : (
          <div />
        )}

        {nextLesson && (
          <Link
            to={`/lesson/${validTrack}/${nextLesson.id}`}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold hover:opacity-95 transition-opacity"
          >
            <span>الدرس التالي: {nextLesson.title}</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
