import { Link, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Home from './pages/Home';
import Category from './pages/Category';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Quote from './pages/Quote';
import About from './pages/About';
import Contact from './pages/Contact';
import Dashboard from './pages/admin/Dashboard';
import AuthModal from './components/AuthModal';
import Header from './components/Header';
import { api, setAuthToken } from './services/api';
import { CartProvider } from './contexts/CartContext';
import { ToastProvider } from './components/Toast';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';

export default function App() {
  const [isSectionsOpen, setIsSectionsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [me, setMe] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(event.target as Node)) {
        setIsSectionsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSectionsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    setIsSectionsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      setAuthToken(token);
      api.get('/auth.php?action=me').then((r:any)=> setMe(r.data.user)).catch(()=>{});
    }
  }, []);
  return (
    <CartProvider>
      <ToastProvider>
        <div className="app">
        <div className="topbar">
        <div className="container topbar-inner">
          <div className="social-icons">
            <a aria-label="Instagram" href="https://instagram.com/yourstore" target="_blank" rel="noreferrer" className="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18 6.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>
            </a>
            <a aria-label="Snapchat" href="https://snapchat.com/add/yourstore" target="_blank" rel="noreferrer" className="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c2.5 0 4.5 1.9 4.9 4.3.2 1.1.1 2 .6 2.8.5.9 1.5 1.4 2.5 1.7-.2.8-1 .9-1.6 1-.5.1-1.1.2-1.2.6-.1.4.3.8.6 1.1.5.5 1.2.9 2 .9-.3.9-1.5 1.1-2.4 1.2-.6.1-1 .3-1 .6 0 .6 1.3 1 .9 1.7-.5.8-2.3.2-3 .9-.5.5-.7 1.3-2.3 1.3s-1.8-.8-2.3-1.3c-.7-.7-2.5 0-3-.9-.4-.7.9-1.1.9-1.7 0-.3-.4-.5-1-.6-.9-.1-2.1-.3-2.4-1.2.8 0 1.5-.4 2-.9.3-.3.7-.7.6-1.1-.1-.4-.7-.5-1.2-.6-.6-.1-1.4-.2-1.6-1 1-.3 2-.8 2.5-1.7.5-.8.4-1.7.6-2.8C7.5 3.9 9.5 2 12 2z"/></svg>
            </a>
            <a aria-label="TikTok" href="https://www.tiktok.com/@yourstore" target="_blank" rel="noreferrer" className="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2c.4 1.7 1.8 3.1 3.5 3.5V9c-1.7 0-3.3-.6-4.5-1.6v6.6c0 3-2.4 5.5-5.5 5.5S5 17 5 14s2.4-5.5 5.5-5.5c.5 0 1 .1 1.5.2V11c-.4-.2-.9-.3-1.5-.3-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4V2h2z"/></svg>
            </a>
            <a aria-label="WhatsApp" href="https://wa.me/966544089944" target="_blank" rel="noreferrer" className="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.7 15l-1 3.7 3.8-1A10 10 0 1 0 12 2Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm4.6-5.4c-.2-.1-1.1-.6-1.3-.7-.2-.1-.3-.1-.5.1l-.6.8c-.1.1-.2.1-.4.1-.2-.1-1-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.5l.5-.6c.1-.2.1-.3 0-.5-.1-.2-.4-1-.5-1.3-.1-.3-.3-.2-.5-.2h-.5c-.2 0-.5.2-.7.4-.2.3-.7.7-.7 1.7 0 1 .7 2  .8 2.2.1.1 1.5 2.3 3.7 3.2.5.2.9.3 1.2.4.5.1 1 0 1.3 0 .4-.1 1.2-.5 1.3-1 .1-.5.1-.9.1-1 0-.1-.2-.2-.4-.3Z"/></svg>
            </a>
            <a aria-label="Pinterest" href="https://www.pinterest.com/yourstore" target="_blank" rel="noreferrer" className="icon">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-3.6 19.1c-.1-.8-.2-2 .1-2.8.2-.9 1.4-6 1.4-6s-.4-.9-.4-2.1c0-2 1.2-3.5 2.7-3.5 1.3 0 2 1 2 2.2 0 1.3-.8 3.1-1.2 4.8-.3 1.4.7 2.6 2.1 2.6 2.5 0 4.3-2.6 4.3-6.3 0-3.3-2.4-5.6-5.8-5.6A6 6 0 0 0 6 8.7a6 6 0 0 0 1 3.3l.4-1.3c.2-.8 1-2.8 1-2.8.5-1 1.6-2 3.5-2 2.5 0 4.4 1.8 4.4 4.5 0 2.5-1.6 4.5-3.7 4.5-.7 0-1.4-.4-1.7-.9l-.5 2c-.2.8-.7 1.8-1 2.4.7.2 1.5.3 2.2.3A10 10 0 1 0 12 2Z"/></svg>
            </a>
          </div>
          <div className="brand-small">ادراج</div>
        </div>
      </div>
      <Header 
        isSectionsOpen={isSectionsOpen}
        setIsSectionsOpen={setIsSectionsOpen}
        dropdownRef={dropdownRef}
        me={me}
        setAuthOpen={setAuthOpen}
      />

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:name" element={<Category />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Dashboard />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div className="footer-col about">
            <div className="footer-brand">ادراج</div>
            <p className="muted">متجرك المتخصص في الطباعة والمنتجات الإعلانية عالية الجودة.</p>
            <div className="social-icons large">
              <a aria-label="Instagram" href="https://instagram.com/yourstore" target="_blank" rel="noreferrer" className="icon"><svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/></svg></a>
              <a aria-label="Snapchat" href="https://snapchat.com/add/yourstore" target="_blank" rel="noreferrer" className="icon"><svg viewBox="0 0 24 24"><path d="M12 2c2.5 0 4.5 1.9 4.9 4.3.2 1.1.1 2 .6 2.8.5.9 1.5 1.4 2.5 1.7-.2.8-1 .9-1.6 1-.5.1-1.1.2-1.2.6-.1.4.3.8.6 1.1.5.5 1.2.9 2 .9-.3.9-1.5 1.1-2.4 1.2-.6.1-1 .3-1 .6 0 .6 1.3 1 .9 1.7-.5.8-2.3.2-3 .9-.5.5-.7 1.3-2.3 1.3s-1.8-.8-2.3-1.3c-.7-.7-2.5 0-3-.9-.4-.7.9-1.1.9-1.7 0-.3-.4-.5-1-.6-.9-.1-2.1-.3-2.4-1.2.8 0 1.5-.4 2-.9.3-.3.7-.7.6-1.1-.1-.4-.7-.5-1.2-.6-.6-.1-1.4-.2-1.6-1 1-.3 2-.8 2.5-1.7.5-.8.4-1.7.6-2.8C7.5 3.9 9.5 2 12 2z"/></svg></a>
              <a aria-label="TikTok" href="https://www.tiktok.com/@yourstore" target="_blank" rel="noreferrer" className="icon"><svg viewBox="0 0 24 24"><path d="M17 2c.4 1.7 1.8 3.1 3.5 3.5V9c-1.7 0-3.3-.6-4.5-1.6v6.6c0 3-2.4 5.5-5.5 5.5S5 17 5 14s2.4-5.5 5.5-5.5c.5 0 1 .1 1.5.2V11c-.4-.2-.9-.3-1.5-.3-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4V2h2z"/></svg></a>
              <a aria-label="WhatsApp" href="https://wa.me/966544089944" target="_blank" rel="noreferrer" className="icon"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.7 15l-1 3.7 3.8-1A10 10 0 1 0 12 2Z"/></svg></a>
              <a aria-label="Pinterest" href="https://www.pinterest.com/yourstore" target="_blank" rel="noreferrer" className="icon"><svg viewBox="0 0 24 24"><path d="M12 2a9.9 9.9 0 0 0-3.6 19.1"/></svg></a>
            </div>
          </div>
          <div className="footer-col links">
            <h3>روابط سريعة</h3>
            <ul>
              <li><Link to="/">الرئيسية</Link></li>
              <li><Link to="/quote">تصاميم حسب الطلب</Link></li>
              <li><Link to="/category/الاعلام">الاعلام</Link></li>
              <li><Link to="/category/الاستاندات">الاستاندات</Link></li>
            </ul>
          </div>
          <div className="footer-col sections">
            <h3>المنتجات</h3>
            <ul>
              <li><Link to="/category/الدروع%20التذكارية">الدروع التذكارية</Link></li>
              <li><Link to="/category/اعمال%20اكرليك">اعمال اكرليك</Link></li>
              <li><Link to="/category/الاختام">الاختام</Link></li>
              <li><Link to="/category/الاعلام">الاعلام</Link></li>
            </ul>
          </div>
          <div className="footer-col contact">
            <h3>تواصل معنا</h3>
            <ul className="contact-list">
              <li>+966544089944</li>
              <li>info@edraj.sa</li>
              <li>الرياض - السعودية</li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} ادراج. جميع الحقوق محفوظة.</span>
          <div className="policies">
            <Link to="#">سياسة الخصوصية</Link>
            <span>•</span>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
      </footer>

        <a className="floating-wa" href="https://wa.me/966544089944" target="_blank" rel="noreferrer" aria-label="WhatsApp" />
        <AuthModal open={authOpen} onClose={()=> setAuthOpen(false)} onAuth={(user)=> setMe(user)} user={me} />
        </div>
      </ToastProvider>
    </CartProvider>
  );
}


