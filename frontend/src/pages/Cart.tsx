import { FaWhatsapp, FaTrash, FaPlus, FaMinus, FaArrowRight, FaCopy } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../components/Toast';
import { useState } from 'react';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const { showSuccess, showError, showInfo, confirm } = useToast();
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState('');

  const generateWhatsAppUrl = (lang: 'en' | 'ar') => {
    if (cart.length === 0) {
      return '';
    }

    const messages = {
      en: generateWhatsAppMessage(cart, 'en'),
      ar: generateWhatsAppMessage(cart, 'ar')
    };

    return `https://wa.me/+966544089944?text=${encodeURIComponent(messages[lang])}`;
  };

  const orderViaWhatsApp = async (lang: 'en' | 'ar') => {
    if (cart.length === 0) {
      showError('السلة فارغة، يرجى إضافة منتجات أولاً');
      return;
    }
    
    // Try to copy message to clipboard for user convenience
    try {
      const messageToCopy = generateWhatsAppMessage(cart, lang);
      await navigator.clipboard.writeText(messageToCopy);
    } catch (err) {
      // Non-blocking: ignore clipboard errors
      console.warn('Clipboard copy failed (non-blocking):', err);
    }

    const whatsappUrl = generateWhatsAppUrl(lang);
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank');
      showSuccess(lang === 'ar' ? 'تم فتح واتساب بنجاح!' : 'WhatsApp opened successfully!');
    }
  };

  const showWhatsAppMessage = () => {
    if (cart.length === 0) {
      showError('السلة فارغة، يرجى إضافة منتجات أولاً');
      return;
    }
    
    const message = generateWhatsAppMessage(cart);
    setGeneratedMessage(message);
    setShowMessageModal(true);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      showSuccess('تم نسخ الرسالة إلى الحافظة!');
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = generatedMessage;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showSuccess('تم نسخ الرسالة إلى الحافظة!');
    }
  };

  const generateWhatsAppMessage = (items: Array<{product: any, quantity: number}>, lang: 'en' | 'ar' = 'ar') => {
    if (!items || items.length === 0) {
      return lang === 'ar' ? 'مرحباً، أريد طلب منتجات من متجركم' : 'Hello, I would like to order products from your store';
    }
    
    const messages = {
      ar: {
        greeting: 'مرحباً، أريد طلب المنتجات التالية:\n\n',
        item: (index: number, name: string, price: string, quantity: number) => 
          `${index + 1}. ${name} - ${price} ر.س (الكمية: ${quantity})`,
        total: (total: number) => `المجموع الإجمالي: ${total.toFixed(2)} ر.س\n\n`,
        thanks: 'شكراً لكم!'
      },
      en: {
        greeting: 'Hello, I would like to order the following products:\n\n',
        item: (index: number, name: string, price: string, quantity: number) => 
          `${index + 1}. ${name} - ${price} SAR (Quantity: ${quantity})`,
        total: (total: number) => `Total: ${total.toFixed(2)} SAR\n\n`,
        thanks: 'Thank you!'
      }
    };

    const t = messages[lang];
    let message = t.greeting;
    let totalPrice = 0;
    
    items.forEach((item, index) => {
      if (!item.product) {
        console.error('Invalid product in cart item:', item);
        return;
      }
      
      const name = item.product.name || (lang === 'ar' ? 'منتج غير محدد' : 'Unknown Product');
      const price = item.product.price || '0';
      
      if (item.product.price) {
        const itemPrice = parseFloat(item.product.price) * item.quantity;
        totalPrice += itemPrice;
      }
      
      message += t.item(index, name, price, item.quantity) + '\n';
      
      if (item.product.description) {
        message += `   ${item.product.description}\n`;
      }
      message += '\n';
    });
    
    if (totalPrice > 0) {
      message += t.total(totalPrice);
    }
    
    message += t.thanks;
    return message;
  };

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1>السلة</h1>
          <div className="empty-cart">
            <h2>السلة فارغة</h2>
            <p>لم تقم بإضافة أي منتجات إلى السلة بعد</p>
            <Link to="/" className="btn btn-primary">
              <FaArrowRight />
              تصفح المنتجات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>السلة ({cart.length} منتج)</h1>
          <button onClick={clearCart} className="btn btn-danger">
            <FaTrash />
            مسح السلة
          </button>
        </div>

        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.product.id} className="cart-item">
              <div className="cart-item-image">
                <img src={item.product.imageUrl} alt={item.product.name} />
              </div>
              
              <div className="cart-item-info">
                <h3>{item.product.name}</h3>
                {item.product.description && (
                  <p className="cart-item-description">{item.product.description}</p>
                )}
                {item.product.price && (
                  <p className="cart-item-price">{item.product.price}</p>
                )}
              </div>

              <div className="cart-item-controls">
                <div className="quantity-controls">
                  <button 
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="quantity-btn"
                    disabled={item.quantity <= 1}
                  >
                    <FaMinus />
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="quantity-btn"
                  >
                    <FaPlus />
                  </button>
                </div>
                
                <button 
                  onClick={() => removeFromCart(item.product.id)}
                  className="btn btn-danger btn-sm"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-actions">
          <div className="whatsapp-buttons" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={() => orderViaWhatsApp('ar')} 
              className="btn btn-whatsapp btn-large"
              title="طلب عبر واتساب باللغة العربية"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FaWhatsapp />
              تواصل معنا على واتساب
            </button>
            
            <button 
              onClick={() => orderViaWhatsApp('en')} 
              className="btn btn-whatsapp btn-large"
              title="Order via WhatsApp in English"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FaWhatsapp />
              Chat on WhatsApp
            </button>
            
            <button 
              onClick={showWhatsAppMessage} 
              className="btn btn-secondary btn-large"
              title="عرض الرسالة لنسخها يدوياً"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FaCopy />
              عرض رسالة الطلب
            </button>
          </div>
          
          <div className="whatsapp-info">
            <small>اختر الطريقة المناسبة لك: العربية أو الإنجليزية أو عرض الرسالة</small>
          </div>
          
          {/* Debug button - remove in production */}
          <button 
            onClick={() => {
              console.log('Current cart state:', cart);
              console.log('Cart length:', cart.length);
              if (cart.length > 0) {
                console.log('First item:', cart[0]);
                console.log('First item product:', cart[0].product);
              }
            }}
            className="btn btn-secondary btn-sm"
            style={{marginTop: '10px', fontSize: '12px'}}
          >
            Debug Cart (Check Console)
          </button>
        </div>
      </div>
      
      {/* WhatsApp Message Modal */}
      {showMessageModal && (
        <div className="modal-backdrop" onClick={() => setShowMessageModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>رسالة طلب واتساب</h3>
              <button 
                className="modal-close"
                onClick={() => setShowMessageModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="message-preview">
                <pre>{generatedMessage}</pre>
              </div>
              <div className="modal-actions">
                <button onClick={copyMessage} className="btn btn-primary">
                  <FaCopy />
                  نسخ الرسالة
                </button>
                <button 
                  onClick={() => {
                    copyMessage();
                    window.open('https://wa.me/966505789660', '_blank');
                  }} 
                  className="btn btn-whatsapp"
                >
                  <FaWhatsapp />
                  نسخ وفتح واتساب
                </button>
                <button 
                  onClick={() => setShowMessageModal(false)} 
                  className="btn btn-secondary"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
