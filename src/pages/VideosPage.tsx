import { useSearchParams } from 'react-router-dom';
import { ExternalPortalView } from '../components/ExternalPortalView';
import { usePlatform } from '../context/PlatformContext';
import type { TrackId } from '../types/platform';

export function VideosPage() {
  const { externalLinks } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTrack = searchParams.get('track');
  const activeTrack: TrackId = paramTrack === 'literary' ? 'literary' : 'scientific';

  const handleTrackSwitch = (track: TrackId) => {
    setSearchParams({ track });
  };

  const currentUrl =
    activeTrack === 'scientific'
      ? externalLinks.scientificVideosUrl
      : externalLinks.literaryVideosUrl;

  const currentTitle =
    activeTrack === 'scientific'
      ? 'فيديوهات القسم العلمي – تقنية المعلومات'
      : 'فيديوهات القسم الأدبي – تقنية المعلومات';

  const currentSubtitle =
    activeTrack === 'scientific'
      ? 'مكتبة الشروحات المرئية المخصصة لطلاب الصف الثالث الثانوي (القسم العلمي)، مرتبطة مباشرة بالمستودع الأصلي وتقبل التحديث التلقائي دون إعادة بناء المنصة.'
      : 'مكتبة الشروحات المرئية المخصصة لطلاب الصف الثالث الثانوي (القسم الأدبي)، مرتبطة مباشرة بالمستودع الأصلي وتقبل التحديث التلقائي دون إعادة بناء المنصة.';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
            بوابة الفيديوهات التعليمية
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            اختر المسار الدراسي لعرض صفحة الفيديوهات الخاصة به داخل المنصة أو في نافذة مستقلة.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-100/90 p-2 dark:border-slate-800 dark:bg-slate-900 sm:w-auto sm:grid-cols-2 sm:gap-1">
          <button
            type="button"
            onClick={() => handleTrackSwitch('scientific')}
            className={`flex min-h-12 w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-extrabold transition-colors cursor-pointer sm:min-w-[190px] sm:whitespace-nowrap ${
              activeTrack === 'scientific'
                ? 'bg-[#0F2942] dark:bg-sky-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            فيديوهات القسم العلمي
          </button>
          <button
            type="button"
            onClick={() => handleTrackSwitch('literary')}
            className={`flex min-h-12 w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-extrabold transition-colors cursor-pointer sm:min-w-[190px] sm:whitespace-nowrap ${
              activeTrack === 'literary'
                ? 'bg-teal-700 dark:bg-teal-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            فيديوهات القسم الأدبي
          </button>
        </div>
      </div>

      <ExternalPortalView
        key={activeTrack}
        title={currentTitle}
        subtitle={currentSubtitle}
        url={currentUrl}
        primaryButtonLabel="عرض صفحة الفيديوهات داخل المنصة"
        accent={activeTrack}
        autoOpenFrame={true}
      />
    </div>
  );
}
