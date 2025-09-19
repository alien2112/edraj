import { Link } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../contexts/CartContext';

type HeaderProps = {
  isSectionsOpen: boolean;
  setIsSectionsOpen: (open: boolean) => void;
  dropdownRef: React.RefObject<HTMLDivElement>;
  me: any;
  setAuthOpen: (open: boolean) => void;
};

export default function Header({ 
  isSectionsOpen, 
  setIsSectionsOpen, 
  dropdownRef, 
  me, 
  setAuthOpen 
}: HeaderProps) {
  const { getTotalItems } = useCart();
  const cartItemCount = getTotalItems();

  return (
    <header className="container header">
      <div className="brand">ادراج</div>
      <nav className="nav">
        <Link to="/">الصفحة الرئيسية</Link>
        <div className={`dropdown ${isSectionsOpen ? 'open' : ''}`} ref={dropdownRef}>
          <button 
            className="dropdown-toggle" 
            aria-haspopup="true" 
            aria-expanded={isSectionsOpen} 
            onClick={() => setIsSectionsOpen(!isSectionsOpen)}
          >
           المنتجات
          </button>
          <div className="dropdown-menu" role="menu">
            <Link to="/category/الدروع%20التذكارية" role="menuitem">الدروع التذكارية</Link>
            <Link to="/category/الاستاندات" role="menuitem">الاستاندات</Link>
            <Link to="/category/الاعلام" role="menuitem">الاعلام</Link>
            <Link to="/category/اعمال%20اكرليك" role="menuitem">اعمال اكرليك</Link>
            <Link to="/category/الاختام" role="menuitem">الاختام</Link>
          </div>
        </div>
        <Link to="/about">من نحن</Link>
        <Link to="/contact">اتصل بنا</Link>
        <Link className="cta" to="/quote">طلب عرض سعر</Link>
        <button className="btn" onClick={() => setAuthOpen(true)} aria-label="الحساب">
          حسابي
        </button>
        {me?.role === 'admin' && <Link to="/admin">الادارة</Link>}
        {cartItemCount > 0 && (
          <Link to="/cart" className="cart-indicator">
            <FaShoppingCart />
            <span className="cart-count">{cartItemCount}</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
