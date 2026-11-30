import { useMemo, useState } from 'react';
import { Search, Trophy } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SCHOOL_ACTIVITY_CATEGORY_LABELS } from '../config/platformLinks';
import type { SchoolActivityCategory } from '../types/platform';
import { EmptyFirebaseSection } from '../components/EmptyFirebaseSection';
import { SafeImage } from '../components/SafeImage';
import { assetUrl } from '../utils/assetUrl';

const CATEGORY_OPTIONS: Array<{ key: 'all' | SchoolActivityCategory; label: string }> = [
  { key: 'all', label: 'جميع النشاطات' },
  ...Object.entries(SCHOOL_ACTIVITY_CATEGORY_LABELS).map(([key, label]) => ({
    key: key as SchoolActivityCategory,
    label,
  })),
];

export function SchoolActivitiesPage() {
  const { schoolActivities } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SchoolActivityCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredActivities = useMemo(() => {
    return schoolActivities.filter((item) => {
      if (!item.isPublished) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.shortDescription.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [schoolActivities, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            <span>الأنشطة اللاصفية والتقنية</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
            النشاطات المدرسية
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            أرشيف النشاطات العلمية والثقافية والمسابقات والمعارض التقنية ومشاركات طلاب ثانوية صلاح الدين جالو.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[200px]">
          <SafeImage
            src={assetUrl('src/assets/images/school_activities_banner_1796028305321.jpg')}
            alt="النشاطات المدرسية والتقنية"
            fallbackTitle="النشاطات المدرسية"
          />
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.key
                  ? 'bg-[#0F2942] dark:bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في النشاطات..."
            aria-label="ابحث في النشاطات المدرسية"
            className="w-full pr-10 pl-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyFirebaseSection
          title="لا توجد نشاطات مدرسية مضافة بعد"
          description="ستعرض هنا بطاقات النشاطات والصور والتقارير المدرسية مباشرة من مجموعة schoolActivities في Firebase بعد ربط قاعدة البيانات وإضافتها من لوحة تحكم المعلم."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.map((activity) => (
            <article
              key={activity.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
            >
              {activity.coverImageUrl && (
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800">
                  <SafeImage src={activity.coverImageUrl} alt={activity.title} />
                </div>
              )}
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span>{SCHOOL_ACTIVITY_CATEGORY_LABELS[activity.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activity.date}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {activity.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activity.shortDescription}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
