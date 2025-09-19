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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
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