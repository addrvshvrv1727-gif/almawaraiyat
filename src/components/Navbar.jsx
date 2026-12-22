import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookMarked, Feather, Menu, X } from 'lucide-react';

export function LanternMark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M16 5H24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 5V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M14 13L20 9L26 13L24 31H16L14 13Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12.5 34H27.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="21" r="3.4" fill="currentColor" opacity="0.92" />
      <circle cx="20" cy="21" r="6" fill="currentColor" opacity="0.16" />
    </svg>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu} id="brand-home-link">
          <LanternMark />
          <div className="brand-text">
            <span className="brand-name">الماورائيات</span>
            <span className="brand-tagline">أرشيف الرعب والغموض</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="التنقل الرئيسي">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            id="nav-home"
          >
            الرئيسية
          </NavLink>
          <NavLink
            to="/library"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            id="nav-library"
          >
            المكتبة
          </NavLink>
          <NavLink
            to="/bookmarks"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            id="nav-bookmarks"
          >
            <BookMarked size={15} />
            المحفوظات
          </NavLink>
        </nav>

        <div className="nav-actions">
          <Link to="/admin" className="nav-admin-link" id="nav-admin">
            <Feather size={15} />
            لوحة الكاتب
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            id="mobile-menu-toggle"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          الرئيسية
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          المكتبة
        </NavLink>
        <NavLink
          to="/bookmarks"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <BookMarked size={15} />
          المحفوظات
        </NavLink>
        <NavLink
          to="/admin"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <Feather size={15} />
          لوحة الكاتب
        </NavLink>
      </div>
    </header>
  );
}
