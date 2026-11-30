import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import type { TrackId } from '../types/platform';
import { usePlatform } from '../context/PlatformContext';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { SafeImage } from '../components/SafeImage';
import { assetUrl } from '../utils/assetUrl';

interface TrackPageProps {
  track: TrackId;
}

export function TrackPage({ track }: TrackPageProps) {
  const { chapters, lessons, summaries, activities } = usePlatform();
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  // Strict isolation between Scientific and Literary track records
  const trackChapters = chapters
    .filter((c) => c.sectionId === track && c.isPublished)
    .sort((a, b) => a.order - b.order);
  const trackLessons = lessons
    .filter((l) => l.sectionId === track && l.isPublished)
    .sort((a, b) => a.order - b.order);
  const trackSummaries = summaries.filter((s) => s.sectionId === track && s.isPublished);
  const trackActivities = activities.filter((a) => a.sectionId === track && a.isPublished);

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

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={`/videos?track=${track}`}
              className={`inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-white text-sm font-bold transition-colors whitespace-nowrap ${
                isScientific
                  ? 'bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500'
                  : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500'
              }`}
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isScientific ? 'فيديوهات القسم العلمي' : 'فيديوهات القسم الأدبي'}</span>
            </Link>

            {isScientific && (
              <>
                <Link
                  to="/question-bank"
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>مذكرة الأسئلة</span>
                </Link>
                <Link
                  to="/quizzes"
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>الاختبارات والمراجعة</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[220px] bg-slate-100 dark:bg-slate-800">
          <SafeImage src={visualSrc} alt={title} fallbackTitle={title} />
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
            <span>الملخصات والملفات</span>
            <FileText className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {trackSummaries.length}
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

      {/* Chapters & Lessons Area */}
      <section className="space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2942] dark:text-white">
          فهرس الفصول والدروس ({isScientific ? 'القسم العلمي' : 'القسم الأدبي'})
        </h2>

        {trackChapters.length === 0 ? (
          <EmptyFirebaseSection
            title={`لا توجد فصول منشورة بعد في ${isScientific ? 'القسم العلمي' : 'القسم الأدبي'}`}
            description={`تم ربط القسم بقاعدة بيانات lessons-65787 (المسار platform/chapters و platform/lessons). فور إضافة فصول ${
              isScientific ? 'القسم العلمي' : 'القسم الأدبي'
            } من لوحة المعلم ستظهر هنا تلقائياً دون أي تداخل مع القسم الآخر.`}
          />
        ) : (
          <div className="space-y-4">
            {trackChapters.map((chapter) => {
              const chapterLessons = trackLessons.filter((l) => l.chapterId === chapter.id);
              const chapterSummaries = trackSummaries.filter((s) => s.chapterId === chapter.id);
              const isOpen = selectedChapterId === chapter.id || trackChapters.length === 1;

              return (
                <div
                  key={chapter.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedChapterId((prev) => (prev === chapter.id ? null : chapter.id))
                    }
                    className="w-full text-right p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                        الفصل {chapter.order} · {chapterLessons.length} دروس
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                        {chapter.title}
                      </h3>
                      {chapter.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400">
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
                              <div className="space-y-0.5">
                                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                  الدرس {lesson.order}
                                </span>
                                <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                  {lesson.title}
                                </div>
                              </div>
                              <ArrowLeft className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {chapterSummaries.length > 0 && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            ملخصات ومراجعات الفصل
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {chapterSummaries.map((sum) => (
                              <a
                                key={sum.id}
                                href={sum.fileUrl || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-500"
                              >
                                <FileText className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                                <span>{sum.title}</span>
                              </a>
                            ))}
                          </div>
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
