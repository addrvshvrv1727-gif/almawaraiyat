import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, KeyRound, Lock } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { getAdminSession, signInAdmin } from '../lib/storiesApi';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'دخول الكاتب — الماورائيات';
    getAdminSession().then((session) => {
      if (session) navigate('/admin', { replace: true });
    });
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signInAdmin({ email, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'تعذر تسجيل الدخول.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-icon-wrap">
          <Lock size={22} />
        </div>

        <h1 className="auth-title">لوحة الكاتب</h1>
        <p className="auth-desc">
          منطقة خاصة بأدهم لإضافة وتعديل ونشر القصص على موقع «الماورائيات».
        </p>

        {!isSupabaseConfigured && (
          <div className="notice-box notice-amber">
            <KeyRound size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
            <div>
              <strong>وضع المعاينة المحلية نشط:</strong> لم يتم ربط بيانات Supabase بعد.
              لتجربة لوحة النشر الآن استخدم كلمة المرور: <code dir="ltr">admin</code>. بعد
              إضافة مفاتيح Supabase يعمل تسجيل الدخول الحقيقي تلقائياً.
            </div>
          </div>
        )}

        {error && (
          <div className="notice-box notice-crimson" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSupabaseConfigured && (
            <div className="form-field">
              <label htmlFor="admin-email" className="form-label">
                البريد الإلكتروني
              </label>
              <input
                id="admin-email"
                type="email"
                className="form-input"
                dir="ltr"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="admin-password" className="form-label">
              كلمة المرور
            </label>
            <input
              id="admin-password"
              type="password"
              className="form-input"
              dir="ltr"
              required
              placeholder={isSupabaseConfigured ? '••••••••' : 'admin'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.4rem' }}
            disabled={submitting}
            id="admin-login-submit"
          >
            {submitting ? 'جاري التحقق...' : 'دخول إلى الاستوديو'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowRight size={15} />
            العودة إلى الموقع
          </Link>
        </div>
      </div>
    </section>
  );
}
