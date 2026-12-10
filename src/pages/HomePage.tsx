import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PLATFORM_IDENTITY } from '../config/platformLinks';

export function HomePage() {
  return (
    <div className="container home-main">
      <div className="home-title">
        <p className="school-name">{PLATFORM_IDENTITY.schoolName}</p>
        <h1>{PLATFORM_IDENTITY.name}</h1>
        <p className="home-sub">الصف الثالث الثانوي — القسم العلمي والقسم الأدبي</p>
      </div>

      <div className="home-buttons">
        <Link className="home-btn" to="/scientific">
          <span>القسم العلمي</span><ArrowLeft size={22} aria-hidden="true" />
        </Link>
        <Link className="home-btn" to="/literary">
          <span>القسم الأدبي</span><ArrowLeft size={22} aria-hidden="true" />
        </Link>
      </div>

      <p className="small home-note">منصة مجانية لطلابنا — اختر قسمك لتصل إلى دروسك وفيديوهاتك واختباراتك.</p>
    </div>
  );
}
