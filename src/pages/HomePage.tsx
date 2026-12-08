import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowUpLeft, Bell, BookOpen, CalendarDays, CheckCircle2,
  ClipboardCheck, FileText, GraduationCap, Layers3, PlayCircle,
  Search, Sparkles, Trophy, Video, Zap,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { PLATFORM_IDENTITY } from '../config/platformLinks';
import { SafeImage } from '../components/SafeImage';
import { assetUrl } from '../utils/assetUrl';
import type { TrackId } from '../types/platform';

function StatCard({ icon: Icon, label, value, tone }: {
  icon: typeof BookOpen; label: string; value: number; tone: 'blue' | 'teal' | 'violet' | 'amber';
}) {
  const tones = {
    blue: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
    teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
        <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{value}</div>
      </div>
    </div>
  );
}

function TrackCard({ track, title, description, image, lessons, chapters, summaries, activities }: {
  track: TrackId; title: string; description: string; image: string;
  lessons: number; chapters: number; summaries: number; activities: number;
}) {
  const isScientific = track === 'scientific';
  return (
    <article className="group rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-44 sm:h-52 overflow-hidden bg-slate-100 dark:bg-slate-800">
        <SafeImage src={image} alt={title} fallbackTitle={title} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
        <div className="absolute bottom-4 right-5 text-white">
          <span className="text-xs font-bold text-white/80">الصف الثالث الثانوي</span>
          <h3 className="font-display text-2xl font-extrabold">{title}</h3>
        </div>
        <span className={`absolute top-4 left-4 rounded-full px-3 py-1 text-[11px] font-bold text-white ${isScientific ? 'bg-sky-600' : 'bg-teal-600'}`}>
          {isScientific ? 'المسار العلمي' : 'المسار الأدبي'}
        </span>
      </div>
      <div className="p-5 sm:p-6 space-y-5">
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{description}</p>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            ['الفصول', chapters], ['الدروس', lessons], ['الملخصات', summaries], ['الأنشطة', activities],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 py-2 px-1">
              <div className="font-display font-extrabold text-lg text-slate-900 dark:text-white tabular-nums">{value}</div>
              <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">{label}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/${track}`} className={`flex-1 min-w-[130px] inline-flex justify-center items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition-colors ${isScientific ? 'bg-[#123453] hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500' : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500'}`}>
            استعراض المنهج <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link to={`/videos?track=${track}`} aria-label={`فيديوهات ${title}`} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            <PlayCircle className="w-4 h-4" /> الفيديوهات
          </Link>
        </div>
      </div>
    </article>
  );
}

export function HomePage() {
  const { notifications, chapters, lessons, summaries, activities } = usePlatform();
  const publishedLessons = lessons.filter((item) => item.isPublished);
  const publishedSummaries = summaries.filter((item) => item.isPublished);
  const publishedActivities = activities.filter((item) => item.isPublished);
  const publishedChapters = chapters.filter((item) => item.isPublished);
  const activeNotifications = notifications.filter((item) => item.status === 'active').slice(0, 3);
  const latestLessons = [...publishedLessons].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 4);

  const countFor = (track: TrackId) => ({
    lessons: publishedLessons.filter((item) => item.sectionId === track).length,
    chapters: publishedChapters.filter((item) => item.sectionId === track).length,
    summaries: publishedSummaries.filter((item) => item.sectionId === track).length,
    activities: publishedActivities.filter((item) => item.sectionId === track).length,
  });
  const scientific = countFor('scientific');
  const literary = countFor('literary');

  return (
    <div className="pb-12">
      <section className="relative overflow-hidden bg-[#0b2138] text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, #38bdf8 0, transparent 28%), radial-gradient(circle at 85% 80%, #14b8a6 0, transparent 30%)' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100">
              <Sparkles className="w-4 h-4" /> بوابتك للتعلم والمراجعة والتفوق
            </div>
            <div className="space-y-3">
              <p className="text-sm text-sky-200">{PLATFORM_IDENTITY.grade} · {PLATFORM_IDENTITY.subject}</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-balance">ابدأ رحلتك نحو التفوق في تقنية المعلومات</h1>
              <p className="max-w-2xl text-sm sm:text-base leading-8 text-slate-300">الدروس والشروحات المرئية والملخصات والأنشطة والاختبارات، منظمة في مكان واحد لطلاب الشعبتين العلمية والأدبية.</p>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/scientific" className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-3 text-sm font-extrabold text-white transition-colors"><GraduationCap className="w-5 h-5" /> ابدأ بالقسم العلمي</Link>
              <Link to="/literary" className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-500 px-5 py-3 text-sm font-extrabold text-white transition-colors"><BookOpen className="w-5 h-5" /> ابدأ بالقسم الأدبي</Link>
            </div>
            <p className="text-xs text-slate-400">إعداد وإشراف: أ. {PLATFORM_IDENTITY.teacherName} · {PLATFORM_IDENTITY.schoolName}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl h-56 sm:h-72 lg:h-80">
              <SafeImage src={assetUrl('src/assets/images/hero_it_learning_1796028303988.jpg')} alt="التعلم في منصة تقنية المعلومات" fallbackTitle="منصة تقنية المعلومات" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071827]/65 to-transparent" />
              <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
                <div><div className="text-xs text-sky-100">منصة تعليمية تفاعلية</div><div className="font-display text-lg font-bold">تعلّم · طبّق · اختبر</div></div>
                <div className="rounded-2xl bg-white/15 backdrop-blur-md p-3"><GraduationCap className="w-7 h-7" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5 relative z-10">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard icon={Layers3} label="الفصول المنشورة" value={publishedChapters.length} tone="blue" />
          <StatCard icon={BookOpen} label="الدروس المتاحة" value={publishedLessons.length} tone="teal" />
          <StatCard icon={FileText} label="الملخصات" value={publishedSummaries.length} tone="violet" />
          <StatCard icon={Zap} label="الأنشطة التفاعلية" value={publishedActivities.length} tone="amber" />
        </section>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><div className="text-xs font-bold text-sky-700 dark:text-sky-400 mb-1">اختر مسارك الدراسي</div><h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">المحتوى التعليمي للشعبتين</h2><p className="text-sm text-slate-500 dark:text-slate-400 mt-2">كل شعبة لها محتواها ودروسها وملخصاتها وأنشطتها.</p></div>
          <Link to="/search" className="inline-flex items-center gap-2 text-sm font-bold text-sky-700 dark:text-sky-400 hover:underline"><Search className="w-4 h-4" /> ابحث في المنصة</Link>
        </div>
        <div className="grid lg:grid-cols-2 gap-5">
          <TrackCard track="scientific" title="القسم العلمي" description="فهرس المنهج العلمي، شرح الدروس، الملخصات، الأنشطة التفاعلية، ومذكرة الأسئلة والاختبارات." image={assetUrl('src/assets/images/scientific_track_visual_1796028304179.jpg')} {...scientific} />
          <TrackCard track="literary" title="القسم الأدبي" description="بوابة منهج القسم الأدبي، شروحات الدروس، الملخصات، الفيديوهات التعليمية والأنشطة التفاعلية." image={assetUrl('src/assets/images/literary_track_visual_1796028304759.jpg')} {...literary} />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-5">
        <div className="flex items-end justify-between gap-3"><div><div className="text-xs font-bold text-teal-700 dark:text-teal-400 mb-1">وصول سريع</div><h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">كل أدواتك التعليمية</h2></div></div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { to: '/videos', label: 'مكتبة الفيديوهات', hint: 'شروحات YouTube', icon: Video, tone: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40' },
            { to: '/quizzes', label: 'الاختبارات والمراجعة', hint: 'تدرب واختبر نفسك', icon: ClipboardCheck, tone: 'text-sky-700 bg-sky-50 dark:bg-sky-950/40' },
            { to: '/question-bank', label: 'بنك الأسئلة', hint: 'مذكرة وتدريبات', icon: FileText, tone: 'text-violet-700 bg-violet-50 dark:bg-violet-950/40' },
            { to: '/exams', label: 'الامتحانات الشهرية', hint: 'مواعيد ونماذج', icon: CalendarDays, tone: 'text-amber-700 bg-amber-50 dark:bg-amber-950/40' },
            { to: '/activities', label: 'النشاطات المدرسية', hint: 'أعمال ومشاركات', icon: Trophy, tone: 'text-teal-700 bg-teal-50 dark:bg-teal-950/40' },
          ].map(({ to, label, hint, icon: Icon, tone }) => (
            <Link key={to} to={to} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-lg transition-all">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tone}`}><Icon className="w-5 h-5" /></div>
              <div className="mt-4 font-display text-sm font-extrabold text-slate-900 dark:text-white">{label}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</div>
              <div className="mt-3 flex justify-end text-slate-400 group-hover:text-sky-600"><ArrowUpLeft className="w-4 h-4" /></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3"><div><div className="text-xs font-bold text-sky-700 dark:text-sky-400">أضيفت إلى المنصة</div><h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white mt-1">أحدث الدروس</h2></div><Link to="/scientific" className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline">عرض الفصول</Link></div>
          {latestLessons.length ? <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {latestLessons.map((lesson) => {
              const trackTitle = lesson.sectionId === 'scientific' ? 'العلمي' : 'الأدبي';
              return <Link key={lesson.id} to={`/lesson/${lesson.sectionId}/${lesson.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${lesson.sectionId === 'scientific' ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' : 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300'}`}><BookOpen className="w-5 h-5" /></div>
                <div className="min-w-0 flex-1"><div className="text-[11px] text-slate-500 dark:text-slate-400">القسم {trackTitle} · الدرس {lesson.order}</div><div className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate group-hover:text-sky-700 dark:group-hover:text-sky-400">{lesson.title}</div></div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0" />
              </Link>;
            })}
          </div> : <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5 text-sm text-slate-500 dark:text-slate-400">ستظهر هنا أحدث الدروس فور نشرها من لوحة المعلم.</div>}
        </div>

        <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3"><div><div className="text-xs font-bold text-amber-700 dark:text-amber-400">ابقَ على اطلاع</div><h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white mt-1">الإعلانات والإشعارات</h2></div><div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center"><Bell className="w-5 h-5" /></div></div>
          {activeNotifications.length ? <div className="space-y-3">
            {activeNotifications.map((item) => <Link key={item.id} to="/notifications" className="block rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:border-amber-300 dark:hover:border-amber-700 transition-colors"><div className="flex items-center justify-between gap-2"><span className="text-[11px] text-slate-500 dark:text-slate-400">{item.publishedDate}</span>{item.priority !== 'normal' && <span className="text-[10px] font-bold text-rose-600">مهم</span>}</div><div className="mt-1 text-sm font-extrabold text-slate-800 dark:text-slate-100">{item.title}</div><p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400 line-clamp-2">{item.body}</p></Link>)}
          </div> : <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5 text-sm text-slate-500 dark:text-slate-400">لا توجد إعلانات جديدة حالياً.</div>}
          <Link to="/notifications" className="inline-flex items-center gap-2 text-sm font-bold text-sky-700 dark:text-sky-400 hover:underline">جميع الإشعارات <ArrowLeft className="w-4 h-4" /></Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="rounded-3xl bg-gradient-to-l from-[#123453] to-[#176b78] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-2"><div className="inline-flex items-center gap-2 text-xs text-teal-100"><CheckCircle2 className="w-4 h-4" /> خطوتك القادمة تبدأ الآن</div><h2 className="font-display text-xl sm:text-2xl font-extrabold">لا تكتفِ بالمشاهدة… تعلّم وطبّق واختبر نفسك</h2><p className="text-sm text-white/75">اختر شعبتك وابدأ بأول درس، ثم انتقل إلى النشاط التفاعلي لترسيخ فهمك.</p></div>
          <Link to="/search" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#123453] hover:bg-sky-50 whitespace-nowrap"><Search className="w-4 h-4" /> ابحث عن درس</Link>
        </div>
      </section>
    </div>
  );
}
