import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun, X, LogIn, ArrowLeft } from 'lucide-react';
import { LogoMark } from '../components/LogoMark';
import { useTheme } from '../context/ThemeContext';
import { usePlatform } from '../context/PlatformContext';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/scientific', label: 'القسم العلمي' },
  { to: '/literary', label: 'القسم الأدبي' },
  { to: '/videos', label: 'الفيديوهات' },
  { to: '/quizzes', label: 'الاختبارات والمراجعة' },
  { to: '/exams', label: 'الامتحانات الشهرية' },
  { to: '/activities', label: 'النشاطات المدرسية' },
  { to: '/notifications', label: 'الإشعارات' },
];

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadNotificationsCount, readNotificationIds, markNotificationAsRead } =
    usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setBellOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeNotifications = notifications.filter((n) => n.status === 'active').slice(0, 5);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded-lg"
          >
            <LogoMark className="w-8 h-8 shrink-0" />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F2942] dark:text-white whitespace-nowrap shrink-0">
              {PLATFORM_IDENTITY.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-5" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#0F2942] dark:text-sky-400 font-bold after:absolute after:inset-x-0 after:-bottom-[18px] after:h-0.5 after:bg-[#0F2942] dark:after:bg-sky-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0F2942] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/search"
              aria-label="البحث في المنصة"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>

            {/* Notification Bell */}
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                aria-label="جرس الإشعارات"
                aria-expanded={bellOpen}
                className="relative w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      الإشعارات والإعلانات
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {unreadNotificationsCount > 0
                        ? `${unreadNotificationsCount} غير مقروء`
                        : 'لا توجد تنبيهات جديدة'}
                    </span>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {activeNotifications.length === 0 ? (
                      <div className="p-5 text-center space-y-2">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          لا توجد إشعارات منشورة حالياً
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          ستظهر الإشعارات تلقائياً فور ربط قاعدة بيانات Firebase ونشرها من لوحة المعلم.
                        </p>
                      </div>
                    ) : (
                      activeNotifications.map((item) => {
                        const isRead = readNotificationIds.includes(item.id);
                        return (
                          <Link
                            key={item.id}
                            to="/notifications"
                            onClick={() => markNotificationAsRead(item.id)}
                            className={`block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors ${
                              !isRead ? 'bg-sky-50/50 dark:bg-sky-950/20' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                              <span>{item.publishedDate}</span>
                              {!isRead && (
                                <span className="font-semibold text-sky-600 dark:text-sky-400">
                                  جديد
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                              {item.title}
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>

                  <Link
                    to="/notifications"
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0F2942] dark:text-sky-400 hover:underline"
                  >
                    <span>عرض جميع الإشعارات</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>

            {/* Primary CTA: Teacher Login */}
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#0F2942] hover:bg-[#173a5e] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>دخول المعلم</span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة الجانبية"
              aria-expanded={mobileMenuOpen}
              className="xl:hidden w-10 h-10 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
            aria-label="القائمة الجانبية"
          >
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LogoMark className="w-8 h-8" />
                <span className="font-display text-sm font-bold text-[#0F2942] dark:text-white">
                  {PLATFORM_IDENTITY.shortName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-[#0F2942] dark:text-sky-300 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`
                  }
                >
                  <span>{item.label}</span>
                </NavLink>
              ))}

              <NavLink
                to="/question-bank"
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-[#0F2942] dark:text-sky-300 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`
                }
              >
                <span>مذكرة الأسئلة (علمي)</span>
              </NavLink>

              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-[#0F2942] dark:text-sky-300 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`
                }
              >
                <span>عن المنصة</span>
              </NavLink>
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <Link
                to="/admin"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-[#0F2942] dark:bg-sky-600 text-white text-sm font-bold"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>تسجيل دخول المعلم</span>
              </Link>
              <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                {PLATFORM_IDENTITY.schoolName} · أ. {PLATFORM_IDENTITY.teacherName}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
