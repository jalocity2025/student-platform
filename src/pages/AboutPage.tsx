import { Link } from 'react-router-dom';
import { LogoMark } from '../components/LogoMark';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <LogoMark className="w-12 h-12" />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] dark:text-white">
              {PLATFORM_IDENTITY.name}
            </h1>
            <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              {PLATFORM_IDENTITY.slogan}
            </p>
          </div>
        </div>

        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          منصة تعليمية إلكترونية متكاملة مخصصة لطلاب الصف الثالث الثانوي في مادة تقنية المعلومات بشقيها العلمي والأدبي، تجمع الدروس والملخصات والفيديوهات التعليمية والأنشطة التفاعلية والاختبارات والإشعارات في بوابة موحدة وسريعة الاستخدام على الهواتف والحواسيب.
        </p>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <dt className="text-xs text-slate-500 dark:text-slate-400">المادة الدراسية</dt>
            <dd className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
              {PLATFORM_IDENTITY.subject}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <dt className="text-xs text-slate-500 dark:text-slate-400">الصف والأقسام</dt>
            <dd className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
              {PLATFORM_IDENTITY.grade} ({PLATFORM_IDENTITY.sectionsLabel})
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <dt className="text-xs text-slate-500 dark:text-slate-400">إعداد وإشراف المعلم</dt>
            <dd className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
              أ. {PLATFORM_IDENTITY.teacherName}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <dt className="text-xs text-slate-500 dark:text-slate-400">المؤسسة التعليمية</dt>
            <dd className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
              {PLATFORM_IDENTITY.schoolName} – {PLATFORM_IDENTITY.country}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/scientific"
            className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold"
          >
            القسم العلمي
          </Link>
          <Link
            to="/literary"
            className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-xl bg-teal-700 dark:bg-teal-600 text-white text-sm font-bold"
          >
            القسم الأدبي
          </Link>
        </div>
      </div>
    </div>
  );
}
