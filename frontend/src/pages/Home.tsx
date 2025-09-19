import { Link } from 'react-router-dom';
import { FaCheckCircle, FaBolt, FaPalette, FaPhone, FaArrowLeft } from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { api } from '../services/api';

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_special: boolean;
  category_name?: string;
  created_at: string;
};

export default function Home() {
  const sections = ['الدروع التذكارية','الاستاندات','الاعلام','اعمال اكرليك','الاختام'];
  const [isVisible, setIsVisible] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data: allProducts } = await api.get('/products.php');
      
      // Filter featured products (is_special = true)
      const featured = allProducts.filter((product: Product) => product.is_special);
      setFeaturedProducts(featured);
      
      // Get 5 most recent products
      const recent = allProducts
        .sort((a: Product, b: Product) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);
      setNewProducts(recent);
    } catch (error) {
      console.error('Error loading products:', error);
      setFeaturedProducts([]);
      setNewProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      <section className="hero block fade-in">
        <div className="hero-content slide-up">
          <h1 className="hero-title">اظهر هويتك بأعمال طباعية عالية الجودة</h1>
          <p className="hero-sub">اختر من أقسامنا المتنوعة أو اطلب تصميم وتجهيز خاص بعلامتك من ادراج.</p>
          <div className="hero-cta">
            <Link className="cta hover-lift" to="/category/الدروع%20التذكارية">
              <span>تصفح المنتجات</span>
              <FaArrowLeft className="cta-icon" />
            </Link>
            <Link className="btn hover-scale" to="/quote">طلب عرض سعر</Link>
          </div>
        </div>
      </section>

      <section className="features container fade-in">
        <div className="feature hover-lift">
          <div className="feature-icon"><FaCheckCircle /></div>
          <div className="feature-title">جودة عالية</div>
          <div className="feature-sub">خامات ممتازة وطباعة دقيقة</div>
        </div>
        <div className="feature hover-lift">
          <div className="feature-icon"><FaBolt /></div>
          <div className="feature-title">تنفيذ سريع</div>
          <div className="feature-sub">تسليم خلال أيام عمل</div>
        </div>
        <div className="feature hover-lift">
          <div className="feature-icon"><FaPalette /></div>
          <div className="feature-title">تصاميم حسب الطلب</div>
          <div className="feature-sub">حلول مخصصة لعلامتك</div>
        </div>
        <div className="feature hover-lift">
          <div className="feature-icon"><FaPhone /></div>
          <div className="feature-title">دعم دائم</div>
          <div className="feature-sub">تواصل سريع عبر واتساب</div>
        </div>
      </section>

      <section className="container">
        <h2 className="section-title slide-in-left">المنجات</h2>
        <div className="grid">
          {sections.map((title, index) => (
            <Link 
              key={title} 
              className="card hover-lift fade-in" 
              to={`/category/${encodeURIComponent(title)}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <h3>{title}</h3>
              <p>تصفح المنتجات</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container">
        <h2 className="section-title slide-in-right">المنتجات المميزة</h2>
        {loading ? (
          <div className="loading-spinner">جاري التحميل...</div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid">
            {featuredProducts.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`} className="card product-card hover-lift">
                <img 
                  src={product.image_url || 'https://via.placeholder.com/600x400?text=Product'} 
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/600x400?text=Product';
                  }}
                />
                <h3>{product.name}</h3>
                {product.price > 0 && <p className="price">{product.price} ر.س</p>}
                {product.category_name && <p className="category muted">{product.category_name}</p>}
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty muted scale-in">لم يتم إضافة منتجات مميزة بعد.</div>
        )}
      </section>

      <section className="container">
        <h2 className="section-title slide-in-left">جديدنا</h2>
        {loading ? (
          <div className="loading-spinner">جاري التحميل...</div>
        ) : newProducts.length > 0 ? (
          <div className="grid">
            {newProducts.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`} className="card product-card hover-lift">
                <img 
                  src={product.image_url || 'https://via.placeholder.com/600x400?text=Product'} 
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/600x400?text=Product';
                  }}
                />
                <h3>{product.name}</h3>
                {product.price > 0 && <p className="price">{product.price} ر.س</p>}
                {product.category_name && <p className="category muted">{product.category_name}</p>}
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty muted scale-in">لم يتم إضافة منتجات بعد.</div>
        )}
      </section>
    </div>
  );
}


