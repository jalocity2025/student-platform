import { Link } from 'react-router-dom';
import { LogoMark } from '../components/LogoMark';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Platform Official Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <LogoMark className="w-8 h-8 shrink-0" />
              <span className="font-display text-base font-bold text-[#0F2942] dark:text-white">
                {PLATFORM_IDENTITY.name}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {PLATFORM_IDENTITY.slogan}
            </p>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
              <p>
                المادة: {PLATFORM_IDENTITY.subject} · {PLATFORM_IDENTITY.grade} ({PLATFORM_IDENTITY.sectionsLabel})
              </p>
              <p>
                إعداد المعلم: {PLATFORM_IDENTITY.teacherName} · {PLATFORM_IDENTITY.schoolName} –{' '}
                {PLATFORM_IDENTITY.country}
              </p>
            </div>
          </div>

          {/* Academic Sections */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              الأقسام والمحتوى
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/scientific" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  القسم العلمي
                </Link>
              </li>
              <li>
                <Link to="/literary" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  القسم الأدبي
                </Link>
              </li>
              <li>
                <Link to="/videos" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  الفيديوهات التعليمية
                </Link>
              </li>
              <li>
                <Link to="/question-bank" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  مذكرة الأسئلة
                </Link>
              </li>
              <li>
                <Link to="/quizzes" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  الاختبارات والمراجعة
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  الامتحانات الشهرية
                </Link>
              </li>
            </ul>
          </div>

          {/* School & Admin */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              الخدمات والمتابعة
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/notifications" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  الإشعارات والإعلانات
                </Link>
              </li>
              <li>
                <Link to="/activities" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  النشاطات المدرسية
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  التعريف بالمنصة
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#0F2942] dark:hover:text-sky-400 transition-colors">
                  لوحة تحكم المعلم
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            جميع الحقوق محفوظة © {new Date().getFullYear()} {PLATFORM_IDENTITY.name} ·{' '}
            {PLATFORM_IDENTITY.schoolName}
          </p>
          <p>إشراف وتطوير: أ. {PLATFORM_IDENTITY.teacherName}</p>
        </div>
      </div>
    </footer>
  );
}
