import { useState } from 'react';
import { api } from '../services/api';

export default function Quote() {
  const [status, setStatus] = useState<string | null>(null);

  function generateWhatsAppUrl(lang: 'en' | 'ar', formData: FormData) {
    const name = formData.get('name');
    const contact = formData.get('contact');
    const category = formData.get('category');
    const details = formData.get('details');

    const messages = {
      en: `Hello, I would like to request a quote:
- Name: ${name}
- Contact: ${contact}
- Category: ${category}
- Details: ${details}`,
      ar: `مرحباً، أود طلب عرض سعر:
- الاسم: ${name}
- وسيلة التواصل: ${contact}
- القسم: ${category}
- التفاصيل: ${details}`
    };

    return `https://wa.me/966505789660?text=${encodeURIComponent(messages[lang])}`;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');
    const form = new FormData(e.currentTarget);
    
    try {
      // Save to backend
      await api.post('/quote.php', {
        name: form.get('name'),
        contact: form.get('contact'),
        category: form.get('category'),
        details: form.get('details')
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      setStatus('success');
    } catch (error) {
      console.error('Quote submission error:', error);
      setStatus('error');
    }
  }

  return (
    <section style={{ backgroundColor: '#111', padding: '2rem', color: '#f2f2f2' }}>
      <h1 style={{ color: '#D4AF37' }}>طلب عرض سعر</h1>
      <form className="form" onSubmit={onSubmit}>
        <label>
          الاسم
          <input name="name" required placeholder="الاسم الكامل" />
        </label>
        <label>
          وسيلة التواصل
          <input name="contact" required placeholder="جوال أو بريد" />
        </label>
        <label>
          القسم
          <select name="category" required>
            <option value="الدروع التذكارية">الدروع التذكارية</option>
            <option value="الاستاندات">الاستاندات</option>
            <option value="الاعلام">الاعلام</option>
            <option value="اعمال اكرليك">اعمال اكرليك</option>
            <option value="الاختام">الاختام</option>
          </select>
        </label>
        <label>
          التفاصيل
          <textarea name="details" rows={5} placeholder="المواصفات والكمية" />
        </label>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
          <a
            href="#"
            onClick={async (e) => {
              e.preventDefault();
              const form = e.currentTarget.closest('form') as HTMLFormElement;
              if (form.checkValidity()) {
                const fd = new FormData(form);
                // Try to copy message to clipboard (non-blocking)
                try {
                  const name = fd.get('name');
                  const contact = fd.get('contact');
                  const category = fd.get('category');
                  const details = fd.get('details');
                  const message = `مرحباً، أود طلب عرض سعر:\n- الاسم: ${name}\n- وسيلة التواصل: ${contact}\n- القسم: ${category}\n- التفاصيل: ${details}`;
                  await navigator.clipboard.writeText(message);
                } catch (_) {}
                window.open(generateWhatsAppUrl('ar', fd), '_blank');
              } else {
                form.reportValidity();
              }
            }}
            className="cta"
            style={{ textDecoration: 'none', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <img src="/whatsapp-icon.png" alt="" style={{ width: '24px', height: '24px' }} />
            تواصل معنا على واتساب
          </a>
          <a
            href="#"
            onClick={async (e) => {
              e.preventDefault();
              const form = e.currentTarget.closest('form') as HTMLFormElement;
              if (form.checkValidity()) {
                const fd = new FormData(form);
                // Try to copy message to clipboard (non-blocking)
                try {
                  const name = fd.get('name');
                  const contact = fd.get('contact');
                  const category = fd.get('category');
                  const details = fd.get('details');
                  const message = `Hello, I would like to request a quote:\n- Name: ${name}\n- Contact: ${contact}\n- Category: ${category}\n- Details: ${details}`;
                  await navigator.clipboard.writeText(message);
                } catch (_) {}
                window.open(generateWhatsAppUrl('en', fd), '_blank');
              } else {
                form.reportValidity();
              }
            }}
            className="cta"
            style={{ textDecoration: 'none', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <img src="/whatsapp-icon.png" alt="" style={{ width: '24px', height: '24px' }} />
            Chat on WhatsApp
          </a>
        </div>
      </form>
      {status === 'loading' && <p>جاري حفظ الطلب...</p>}
      {status === 'success' && <p>تم حفظ الطلب بنجاح.</p>}
      {status === 'error' && <p>حدث خطأ في حفظ الطلب، حاول لاحقاً.</p>}
    </section>
  );
}