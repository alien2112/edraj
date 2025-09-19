import { useState } from 'react';
import { api, setAuthToken } from '../services/api';

interface Props { open: boolean; onClose: () => void; onAuth: (user: any | null) => void; user?: any | null }

export default function AuthModal({ open, onClose, onAuth, user }: Props) {
  const [mode, setMode] = useState<'login'|'register'>('login');
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const logout = () => {
    setAuthToken(undefined);
    onAuth(null);
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      if (mode === 'login') {
        const { data } = await api.post('/auth.php?action=login', { email, password });
        setAuthToken(data.token); onAuth(data.user); onClose();
      } else {
        const { data } = await api.post('/auth.php?action=register', { name, email, phone, password });
        setAuthToken(data.token); onAuth(data.user); onClose();
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || 'خطأ غير متوقع');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {user ? (
          <div>
            <h2>حسابي</h2>
            <div className="form" style={{gap:8}}>
              <div><strong>الاسم:</strong> {user.name || '-'}</div>
              <div><strong>الايميل:</strong> {user.email || '-'}</div>
              {user.phone && <div><strong>الجوال:</strong> {user.phone}</div>}
              {user.role && <div><strong>الصلاحية:</strong> {user.role}</div>}
            </div>
            <div style={{display:'flex',gap:8,justifyContent:'flex-end',marginTop:12}}>
              <button className="btn" onClick={onClose}>إغلاق</button>
              <button className="cta" onClick={logout}>تسجيل الخروج</button>
            </div>
          </div>
        ) : (
          <>
            <h2>{mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}</h2>
            <form className="form" onSubmit={submit}>
              {mode === 'register' && (
                <label>الاسم الكامل<input value={name} onChange={e=>setName(e.target.value)} required /></label>
              )}
              <label>البريد الإلكتروني<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
              {mode === 'register' && (
                <label>الجوال<input value={phone} onChange={e=>setPhone(e.target.value)} required /></label>
              )}
              <label>كلمة المرور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
              {error && <div className="error">{error}</div>}
              <button className="cta" disabled={loading} type="submit">{loading ? '...' : 'متابعة'}</button>
            </form>
            <div className="muted" style={{marginTop:8}}>
              {mode === 'login' ? (
                <>ليس لديك حساب؟ <button className="link" onClick={()=>setMode('register')}>إنشاء حساب</button></>
              ) : (
                <>لديك حساب؟ <button className="link" onClick={()=>setMode('login')}>تسجيل الدخول</button></>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}


