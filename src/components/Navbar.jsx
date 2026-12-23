import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookMarked, Feather, Menu, X } from 'lucide-react';

import LivingRiftLogo, { LivingRiftMark } from './LivingRiftLogo';

export const LanternMark = LivingRiftMark;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <LivingRiftLogo to="/" onClick={closeMenu} id="brand-home-link" size="nav" />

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
