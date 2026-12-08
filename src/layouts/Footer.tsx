import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, GraduationCap } from 'lucide-react';
import { LogoMark } from '../components/LogoMark';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

const linkClass = 'block rounded-lg py-1.5 text-sm text-[#c3d5cf] transition-colors hover:text-[#f5b942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942]';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#102f2a] text-[#a9c0b9]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 pb-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr] lg:gap-10">
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f5b942] text-[#102f2a]">
                <LogoMark className="h-8 w-8" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-base font-extrabold text-white">{PLATFORM_IDENTITY.name}</div>
                <div className="mt-0.5 text-xs text-[#8fa9a1]">منصة تقنية المعلومات التعليمية</div>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-7 text-[#b5c9c2]">{PLATFORM_IDENTITY.slogan}</p>
            <div className="space-y-1.5 text-sm leading-6 text-[#8fa9a1]">
              <p>{PLATFORM_IDENTITY.subject} · {PLATFORM_IDENTITY.grade} · {PLATFORM_IDENTITY.sectionsLabel}</p>
              <p>إعداد المعلم: {PLATFORM_IDENTITY.teacherName}</p>
              <p>{PLATFORM_IDENTITY.schoolName} – {PLATFORM_IDENTITY.country}</p>
            </div>
          </section>

          <nav aria-label="روابط التعلم">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold text-white"><BookOpen className="h-4 w-4 text-[#f5b942]" /> المحتوى التعليمي</h2>
            <Link to="/scientific" className={linkClass}>القسم العلمي</Link>
            <Link to="/literary" className={linkClass}>القسم الأدبي</Link>
            <Link to="/videos" className={linkClass}>الفيديوهات التعليمية</Link>
            <Link to="/question-bank" className={linkClass}>مذكرة الأسئلة</Link>
          </nav>

          <nav aria-label="الاختبارات والموارد">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold text-white"><ClipboardCheck className="h-4 w-4 text-[#f5b942]" /> المراجعة والتقييم</h2>
            <Link to="/quizzes" className={linkClass}>الاختبارات والمراجعة</Link>
            <Link to="/exams" className={linkClass}>الامتحانات الشهرية</Link>
            <Link to="/activities" className={linkClass}>المشاريع والتكليفات</Link>
            <Link to="/notifications" className={linkClass}>الإشعارات والإعلانات</Link>
          </nav>

          <section>
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold text-white"><GraduationCap className="h-4 w-4 text-[#f5b942]" /> عن المنصة</h2>
            <p className="text-sm leading-7 text-[#b5c9c2]">مساحة تعليمية تجمع الدروس والملخصات والفيديوهات والاختبارات لطلاب الصف الثالث الثانوي.</p>
            <Link to="/about" className={`${linkClass} mt-2`}>التعريف بالمنصة</Link>
            <Link to="/admin" className={linkClass}>لوحة تحكم المعلم</Link>
          </section>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-xs leading-6 text-[#8fa9a1] sm:flex-row sm:items-center">
          <p>جميع الحقوق محفوظة © {new Date().getFullYear()} {PLATFORM_IDENTITY.name} · {PLATFORM_IDENTITY.schoolName}</p>
          <p>إشراف وتطوير: أ. {PLATFORM_IDENTITY.teacherName}</p>
        </div>
      </div>
    </footer>
  );
}
