import { useMemo, useState } from 'react';

export default function Contact() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const waText = useMemo(() => {
    const lines = [
      `الاسم: ${fullName || '-'} `,
      `الهاتف: ${phone || '-'} `,
      email ? `البريد: ${email}` : undefined,
      city ? `المدينة: ${city}` : undefined,
      subject ? `الموضوع: ${subject}` : undefined,
      message ? `الرسالة: ${message}` : undefined,
    ].filter(Boolean).join('\n');
    return encodeURIComponent(lines);
  }, [fullName, phone, email, city, subject, message]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = `https://wa.me/966544089944?text=${waText}`;
    window.open(url, '_blank');
  };

  return (
    <div className="contact-page fade-in">
      <h1 className="page-title slide-up">تواصل معنا</h1>
      <p className="muted slide-up" style={{marginTop: -6}}>يسعدنا مساعدتك في أي استفسار أو طلب خاص.</p>

      <div className="contact-grid">
        <section className="card info slide-up">
          <h2>معلومات التواصل</h2>
          <ul className="info-list">
            <li>
              <span>الواتساب</span>
              <a href="https://wa.me/966544089944" target="_blank" rel="noreferrer">+966544089944</a>
            </li>
            <li>
              <span>الهاتف</span>
              <a href="tel:+966544089944">+966544089944</a>
            </li>
            <li>
              <span>البريد الإلكتروني</span>
              <a href="mailto:info@edraj.sa">info@edraj.sa</a>
            </li>
            <li>
              <span>الموقع</span>
              <span>الرياض - السعودية</span>
            </li>
          </ul>
        </section>

        <section className="card form slide-up">
          <h2>أرسل لنا رسالة</h2>
          <p className="muted">املأ الحقول وسنتواصل معك عبر الواتساب.</p>
          <form className="form" onSubmit={onSubmit}>
            <label>
              الاسم الكامل
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="أدخل اسمك الكامل" required />
            </label>
            <label>
              رقم الهاتف
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05xxxxxxxx" required />
            </label>
            <label>
              البريد الإلكتروني
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="example@email.com" />
            </label>
            <label>
              المدينة
              <input value={city} onChange={e => setCity(e.target.value)} placeholder="المدينة/المنطقة" />
            </label>
            <label>
              الموضوع
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="موضوع الرسالة" required />
            </label>
            <label>
              الرسالة
              <textarea rows={5} value={message} onChange={e => setMessage(e.target.value)} placeholder="اكتب رسالتك هنا..." />
            </label>
            <button className="cta" type="submit">إرسال عبر الواتساب</button>
          </form>
        </section>

        <section className="card map slide-up">
          <h2>موقعنا على الخريطة</h2>
          <iframe
            title="map"
            className="map-frame"
            loading="lazy"
            src="https://www.google.com/maps?q=24.7127,46.6818&z=14&output=embed"
          />
        </section>

        <section className="card hours slide-up">
          <h2>ساعات العمل</h2>
          <ul className="hours-list">
            <li><span>السبت - الخميس (صباحاً)</span><span>9:00 ص - 12:00 ظ</span></li>
            <li><span>السبت - الخميس (مساءً)</span><span>4:00 م - 10:30 م</span></li>
            <li><span>الجمعة</span><span>مغلق</span></li>
          </ul>
          <div className="note muted">نرد على معظم الرسائل خلال 24 ساعة.</div>
        </section>
      </div>
    </div>
  );
}


