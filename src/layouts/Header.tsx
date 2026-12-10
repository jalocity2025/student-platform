
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, X, LogIn } from 'lucide-react';
import { LogoMark } from '../components/LogoMark';
import { useTheme } from '../context/ThemeContext';
import { usePlatform } from '../context/PlatformContext';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/scientific', label: 'القسم العلمي' },
  { to: '/literary', label: 'القسم الأدبي' },
  { to: '/videos', label: 'الفيديوهات' },
  { to: '/quizzes', label: 'الاختبارات' },
  { to: '/exams', label: 'الامتحانات' },
  { to: '/notifications', label: 'الإشعارات' },
];

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { unreadNotificationsCount } = usePlatform();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="container header-inner">

        <div className="header-top">

          <Link to="/" className="logo-mark" aria-label="الرئيسية">
            <LogoMark />
          </Link>

          <div className="brand">
            <p className="site-title">
              <Link to="/">{PLATFORM_IDENTITY.name}</Link>
            </p>
            <p className="site-subtitle">
              {PLATFORM_IDENTITY.schoolName} · الصف الثالث الثانوي
            </p>
          </div>

          {/* مجموعة أزرار التحكم بجوار اسم المنصة */}
          <div className="header-actions">

            <button
              className="theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل الوضع الليلي والنهاري"
            >
              {theme === 'dark' ? (
                <>
                  <Sun size={17} />
                  <span>نهاري</span>
                </>
              ) : (
                <>
                  <Moon size={17} />
                  <span>ليلي</span>
                </>
              )}
            </button>

            <Link className="btn btn-gold btn-teacher" to="/admin">
              <LogIn size={16} />
              <span>دخول المعلم</span>
            </Link>

            <Link
              className="header-notifications"
              to="/notifications"
              aria-label="الإشعارات"
            >
              <Bell size={19} />
              {unreadNotificationsCount > 0 && (
                <span>{unreadNotificationsCount}</span>
              )}
            </Link>

          </div>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(value => !value)}
            aria-expanded={mobileMenuOpen}
            aria-label="فتح قائمة التنقل"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            <span className="menu-toggle-text">القائمة</span>
          </button>

        </div>

        <nav
          ref={menuRef}
          className={`main-nav ${mobileMenuOpen ? 'open' : ''}`}
          aria-label="التنقل الرئيسي"
        >
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

      </div>
    </header>
  );
}
