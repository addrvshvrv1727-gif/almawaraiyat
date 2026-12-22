import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getAdminSession } from '../lib/storiesApi';

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking'); // checking | allowed | denied
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((res) => {
        if (!active) return;
        if (res) {
          setSession(res);
          setStatus('allowed');
        } else {
          setStatus('denied');
        }
      })
      .catch(() => {
        if (active) setStatus('denied');
      });
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>جاري التحقق من صلاحية الدخول...</p>
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />;
  }

  return typeof children === 'function' ? children(session) : children;
}
