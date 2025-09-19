import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowRight, FaShoppingCart, FaWhatsapp, FaPlus, FaMinus } from 'react-icons/fa';
import { api } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../components/Toast';

type Product = {
  id: string;
  name: string;
  description: string;
  price?: string;
  imageUrl: string;
  category?: string;
  isSpecial: boolean;
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { cart, addToCart } = useCart();
  const { showSuccess, showError, showInfo, confirm } = useToast();

  useEffect(() => {
    async function loadProduct() {
      if (!id) return;
      
      setLoading(true);
      try {
        const { data } = await api.get(`/product.php?id=${id}`);
        setProduct(data);
      } catch (error) {
        console.error('Error loading product:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    }
    
    loadProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCart(product, quantity);
    showSuccess('تم إضافة المنتج إلى السلة');
  };

  const updateQuantity = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };

  const orderViaWhatsApp = async () => {
    if (!product) {
      showError('لم يتم تحميل المنتج بشكل صحيح');
      return;
    }
    
    const cartItems = cart.length > 0 ? cart : [{ product, quantity }];
    const message = generateWhatsAppMessage(cartItems);
    
    console.log('Product:', product);
    console.log('Cart items:', cartItems);
    console.log('Generated message:', message);
    
    try {
      // Copy message to clipboard first
      await navigator.clipboard.writeText(message);
      console.log('Message copied to clipboard');
      
      // Show user instruction with toast confirm
      const userConfirmed = await confirm(
        'تم نسخ رسالة الطلب إلى الحافظة. سيتم فتح واتساب الآن. بعد فتح واتساب، اضغط Ctrl+V (أو Cmd+V على Mac) للصق الرسالة. هل تريد المتابعة؟',
        'فتح واتساب'
      );
      
      if (userConfirmed) {
        // Try different WhatsApp URL formats
        const phoneNumber = '966544089944';
        
        // First try: Simple URL without message
        const whatsappUrl = `https://wa.me/${phoneNumber}`;
        console.log('WhatsApp URL:', whatsappUrl);
        
        // Open WhatsApp
        const newWindow = window.open(whatsappUrl, '_blank');
        
        // Fallback if the window doesn't open
        if (!newWindow) {
          // Try alternative URL format
          const alternativeUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}`;
          window.open(alternativeUrl, '_blank');
        }
        
        showSuccess('تم فتح واتساب بنجاح!');
      }
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      
      // Fallback: Show message in info toast and open WhatsApp
      showInfo('تعذر نسخ الرسالة تلقائياً. سيتم فتح واتساب للنسخ اليدوي.');
      
      const phoneNumber = '966544089944';
      const whatsappUrl = `https://wa.me/${phoneNumber}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  const generateWhatsAppMessage = (items: Array<{product: Product, quantity: number}>) => {
    if (!items || items.length === 0) {
      return 'مرحباً، أريد طلب منتجات من متجركم';
    }
    
    let message = 'مرحباً، أريد طلب المنتجات التالية:\n\n';
    let totalPrice = 0;
    
    items.forEach((item, index) => {
      if (!item.product) {
        console.error('Invalid product in cart item:', item);
        return;
      }
      
      message += `${index + 1}. ${item.product.name || 'منتج غير محدد'}`;
      
      if (item.product.price) {
        const itemPrice = parseFloat(item.product.price) * item.quantity;
        totalPrice += itemPrice;
        message += ` - ${item.product.price} ر.س`;
      }
      
      message += ` (الكمية: ${item.quantity})\n`;
      
      if (item.product.description) {
        message += `   ${item.product.description}\n`;
      }
      message += '\n';
    });
    
    if (totalPrice > 0) {
      message += `المجموع الإجمالي: ${totalPrice.toFixed(2)} ر.س\n\n`;
    }
    
    message += 'شكراً لكم!';
    return message;
  };

  if (loading) {
    return (
      <div className="product-details-loading">
        <div className="loading-spinner"></div>
        <p>جاري تحميل المنتج...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-details-error">
        <h2>المنتج غير موجود</h2>
        <button onClick={() => navigate('/')} className="btn">العودة للرئيسية</button>
      </div>
    );
  }

  return (
    <div className="product-details">
      <div className="container">
        <div className="breadcrumb">
          <button onClick={() => navigate(-1)} className="back-btn">
            <FaArrowRight />
            العودة
          </button>
          {product.category && (
            <span className="category-badge">{product.category}</span>
          )}
        </div>

        <div className="product-content">
          <div className="product-image">
            <img src={product.imageUrl} alt={product.name} />
            {product.isSpecial && (
              <div className="special-badge">مميز</div>
            )}
          </div>

          <div className="product-info">
            <h1 className="product-title">{product.name}</h1>
            
            {product.description && (
              <div className="product-description">
                <h3>الوصف</h3>
                <p>{product.description}</p>
              </div>
            )}

            {product.price && (
              <div className="product-price">
                <span className="price-label">السعر:</span>
                <span className="price-value">{product.price}</span>
              </div>
            )}

            <div className="quantity-selector">
              <label>الكمية:</label>
              <div className="quantity-controls">
                <button 
                  onClick={() => updateQuantity(-1)}
                  className="quantity-btn"
                  disabled={quantity <= 1}
                >
                  <FaMinus />
                </button>
                <span className="quantity-value">{quantity}</span>
                <button 
                  onClick={() => updateQuantity(1)}
                  className="quantity-btn"
                >
                  <FaPlus />
                </button>
              </div>
            </div>

            <div className="product-actions">
              <button onClick={handleAddToCart} className="btn btn-primary add-to-cart">
                <FaShoppingCart />
                إضافة للسلة
              </button>
              
              <button onClick={orderViaWhatsApp} className="btn btn-whatsapp">
                <FaWhatsapp />
                طلب عبر واتساب
              </button>
            </div>

            {cart.length > 0 && (
              <div className="cart-summary">
                <h3>السلة ({cart.length} منتج)</h3>
                <button onClick={orderViaWhatsApp} className="btn btn-whatsapp">
                  <FaWhatsapp />
                  طلب جميع المنتجات
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
