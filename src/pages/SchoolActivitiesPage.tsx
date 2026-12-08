import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, ClipboardList, Code2, Image as ImageIcon, Search, Trophy } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SCHOOL_ACTIVITY_CATEGORY_LABELS } from '../config/platformLinks';
import type { TrackId } from '../types/platform';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { SafeImage } from '../components/SafeImage';
import { assetUrl, resolveAssetUrl } from '../utils/assetUrl';

const TRACKS: Array<{ id: TrackId; label: string }> = [
  { id: 'scientific', label: 'القسم العلمي' },
  { id: 'literary', label: 'القسم الأدبي' },
];

export function SchoolActivitiesPage() {
  const { schoolProjects, schoolActivities } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTrack: TrackId = searchParams.get('track') === 'literary' ? 'literary' : 'scientific';
  const [selectedTrack, setSelectedTrack] = useState<TrackId>(requestedTrack);

  useEffect(() => {
    setSelectedTrack(requestedTrack);
  }, [requestedTrack]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return schoolProjects
      .filter((project) => project.isPublished && project.sectionId === selectedTrack)
      .filter((project) => {
        if (!query) return true;
        return `${project.title} ${project.instructions || ''} ${project.vb6Code || ''}`.toLowerCase().includes(query);
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [schoolProjects, selectedTrack, searchQuery]);

  const publishedEvents = useMemo(
    () => schoolActivities.filter((item) => item.isPublished),
    [schoolActivities],
  );

  const formatDate = (value?: string) => {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ar-LY');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            <span>المشاريع والتكليفات الورقية</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
            النشاطات المدرسية
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            هنا ينشر المعلم الأسئلة والتطبيقات والمشاريع المطلوبة من الطلاب. اختر شعبتك، واقرأ التعليمات، وجهّز إجابتك ورقياً كما هو مطلوب في كل تكليف.
          </p>
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-sky-100 dark:bg-sky-950/50 px-3 py-1.5 text-xs font-bold text-sky-800 dark:text-sky-200">
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            تُنجز التكليفات ورقياً
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[200px]">
          <SafeImage
            src={assetUrl('src/assets/images/school_activities_banner_1796028305321.jpg')}
            alt="النشاطات المدرسية والمشاريع الطلابية"
            fallbackTitle="المشاريع والتكليفات المدرسية"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="اختيار الشعبة">
          {TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={selectedTrack === track.id}
              onClick={() => {
                setSelectedTrack(track.id);
                setSearchParams({ track: track.id }, { replace: true });
              }}
              className={`px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                selectedTrack === track.id
                  ? 'bg-[#0F2942] text-white dark:bg-sky-600'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-800'
              }`}
            >
              {track.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في المشاريع والتكليفات..."
            aria-label="ابحث في المشاريع والتكليفات"
            className="w-full pr-10 pl-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          تكليفات {selectedTrack === 'scientific' ? 'القسم العلمي' : 'القسم الأدبي'}
        </h2>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{filteredProjects.length} تكليف</span>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyFirebaseSection
          title="لا توجد تكليفات منشورة لهذا القسم حالياً"
          description="عندما ينشر المعلم سؤالاً أو مشروعاً للقسم الذي اخترته، سيظهر هنا مع تعليماته أو كود VB6 أو صورته."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className={`rounded-2xl border-2 border-sky-300 dark:border-sky-800 bg-gradient-to-br from-sky-50 via-cyan-50 to-emerald-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25 shadow-sm overflow-hidden flex flex-col min-w-0 ${project.format === 'text' ? 'md:col-span-2' : ''}`}
            >
              <div className="flex items-start justify-between gap-3 p-5 pb-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-sky-200 dark:bg-sky-900/70 text-sky-900 dark:text-sky-100 flex items-center justify-center">
                    {project.format === 'vb6' ? <Code2 className="w-5 h-5" aria-hidden="true" /> : project.format === 'image' ? <ImageIcon className="w-5 h-5" aria-hidden="true" /> : <BookOpen className="w-5 h-5" aria-hidden="true" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-sky-800 dark:text-sky-300">
                      {project.format === 'text' ? 'سؤال أو تكليف نصي' : project.format === 'vb6' ? 'تطبيق مع كود VB6' : 'تكليف مرفق بصورة'}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white break-words">{project.title}</h3>
                    {project.createdAt && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">تاريخ النشر: {formatDate(project.createdAt)}</p>}
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-sky-700 text-white px-2.5 py-1 text-[10px] font-bold">تكليف جديد</span>
              </div>

              {project.instructions && (
                <div className="px-5 sm:px-6 pb-5 min-w-0">
                  <div className={project.format === 'text' ? 'rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-100/80 dark:bg-sky-950/45 p-4 sm:p-6' : ''}>
                    <p
                      className={`text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                        project.format === 'text'
                          ? 'text-lg sm:text-xl leading-9 sm:leading-10 font-medium'
                          : 'text-base sm:text-lg leading-8 sm:leading-9'
                      }`}
                    >
                      {project.instructions}
                    </p>
                  </div>
                </div>
              )}

              {project.format === 'vb6' && project.vb6Code && (
                <div className="px-5 pb-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-900 dark:text-sky-200 mb-2">
                    <Code2 className="w-4 h-4" aria-hidden="true" /> كود VB6
                  </div>
                  <pre dir="ltr" className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-950 text-emerald-100 p-4 text-xs sm:text-sm font-mono leading-6 whitespace-pre-wrap">{project.vb6Code}</pre>
                </div>
              )}

              {project.format === 'image' && project.imageUrl && (
                <div className="px-5 pb-5">
                  <a href={resolveAssetUrl(project.imageUrl)} target="_blank" rel="noreferrer" className="block rounded-xl border border-sky-200 bg-white p-2 dark:border-sky-800 dark:bg-slate-900">
                    <SafeImage src={project.imageUrl} alt={`صورة التكليف: ${project.title}`} className="mx-auto block h-auto max-h-none w-full object-contain" fallbackTitle="تعذر عرض صورة التكليف" />
                  </a>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={resolveAssetUrl(project.imageUrl)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-200 dark:hover:bg-slate-800">عرض الصورة بالحجم الأصلي</a>
                    <a href={resolveAssetUrl(project.imageUrl)} download className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-bold text-white hover:bg-sky-800"><ImageIcon className="h-4 w-4" aria-hidden="true" /> تنزيل الصورة</a>
                  </div>
                </div>
              )}

              <div className="mt-auto border-t border-sky-200 dark:border-sky-900 px-5 py-3 flex items-center gap-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
                <ClipboardList className="w-4 h-4" aria-hidden="true" />
                جهّز إجابتك أو مشروعك ورقياً وقدّمه حسب تعليمات المعلم
              </div>
            </article>
          ))}
        </div>
      )}

      {publishedEvents.length > 0 && (
        <section className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-800 dark:text-white">أرشيف الفعاليات المدرسية</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">الأخبار والتقارير والفعاليات التي سبق نشرها.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedEvents.map((event) => (
              <article key={event.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                {event.coverImageUrl && <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800"><SafeImage src={event.coverImageUrl} alt={event.title} /></div>}
                <div className="p-4 space-y-2">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{SCHOOL_ACTIVITY_CATEGORY_LABELS[event.category]} · {event.date}</div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{event.title}</h3>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{event.shortDescription}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
