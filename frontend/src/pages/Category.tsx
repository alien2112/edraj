import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

type Item = {
  id: string;
  title: string;
  imageUrl: string;
  price?: string;
};

export default function Category() {
  const { name } = useParams();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get(`/category.php?name=${encodeURIComponent(name ?? '')}`);
        setItems(data.items || []);
      } catch (e) {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [name]);

  return (
    <section className="category-page">
      <div className="category-header">
        <h1 className="category-title">{name}</h1>
        <p className="category-subtitle">اكتشف مجموعتنا المتنوعة من المنتجات عالية الجودة</p>
      </div>
      
      {loading ? (
        <div className="category-loading">
          <div className="loading-spinner"></div>
          <p>جاري تحميل المنتجات...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="category-grid">
          {items.map((item, index) => (
            <Link 
              key={item.id} 
              to={`/product/${item.id}`} 
              className="category-item fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="category-item-image">
                <img src={item.imageUrl} alt={item.title} />
                <div className="category-item-overlay">
                  <div className="category-item-actions">
                    <span className="view-btn">عرض التفاصيل</span>
                  </div>
                </div>
              </div>
              <div className="category-item-content">
                <h3 className="category-item-title">{item.title}</h3>
                {item.price && (
                  <div className="category-item-price">
                    <span className="price-label">السعر</span>
                    <span className="price-value">{item.price}</span>
                  </div>
                )}
              </div>
              <div className="category-item-badge">
                <span>جديد</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="category-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 12l2 2 4-4"/>
              <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"/>
            </svg>
          </div>
          <h3>لا توجد منتجات حالياً</h3>
          <p>نعمل على إضافة منتجات جديدة لهذه الفئة قريباً</p>
          <Link to="/" className="btn cta">العودة للرئيسية</Link>
        </div>
      )}
    </section>
  );
}


