import { Link } from 'react-router-dom';
import { LanternMark } from './Navbar';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">
              <LanternMark />
              <div className="brand-text">
                <span className="brand-name">الماورائيات</span>
                <span className="brand-tagline">أرشيف الرعب والغموض</span>
              </div>
            </Link>
            <p className="footer-desc">
              مساحة عربية مخصصة لحكايات الظل، البيوت المسكونة، والقصص التي يُفضَّل قراءتها بعد
              منتصف الليل بهدوء... مع إضاءة خافتة.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">أقسام الأرشيف</h3>
            <div className="footer-links">
              <Link to="/library">جميع القصص</Link>
              <Link to="/library?category=بيوت مسكونة">بيوت مسكونة</Link>
              <Link to="/library?category=رعب طرق">رعب طرق</Link>
              <Link to="/library?category=أشياء ملعونة">أشياء ملعونة</Link>
              <Link to="/library?category=حكايات نيلية">حكايات نيلية</Link>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">الماورائيات</h3>
            <div className="footer-links">
              <Link to="/">الصفحة الرئيسية</Link>
              <Link to="/bookmarks">القصص المحفوظة</Link>
              <Link to="/admin">لوحة الكاتب (نشر قصة)</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {CURRENT_YEAR} الماورائيات — جميع الحقوق محفوظة لأدهم.</span>
          <span>أطفئ الأنوار قبل القراءة.</span>
        </div>
      </div>
    </footer>
  );
}
