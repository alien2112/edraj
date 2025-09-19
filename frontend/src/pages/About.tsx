import { useEffect, useRef, useState } from 'react';

function useInView(threshold: number = 0.2) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && setInView(true));
    }, { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView } as const;
}

function Counter({ to, label }: { to: number; label: string }) {
  const { ref, inView } = useInView(0.4);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1200;
    const step = (t: number) => {
      const progress = Math.min(1, (t - start) / duration);
      setValue(Math.floor(progress * to));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <div className="stat fade-in" ref={ref as any}>
      <div className="stat-value">{value.toLocaleString('ar')}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function About() {
  return (
    <div className="about-page fade-in">
      <section className="hero slide-up">
        <h1 className="page-title">ادراج</h1>
        <p className="lead">
          نحن في <span className="highlight">ادراج</span> نقدّم حلول طباعة وإعلان متكاملة تصنع لك
          <span className="highlight"> هوية مميزة</span> وتظهر علامتك بأسلوب حديث وجودة عالية.
        </p>
      </section>

      <section className="card section slide-up">
        <h2>رؤيتنا</h2>
        <p>أن نكون الشريك الأول في عالم الطباعة والإعلان الذي يجمع بين الجودة، الأسلوب العصري، والتعبير عن الهوية.</p>
      </section>

      <section className="card section slide-up">
        <h2>هدفنا</h2>
        <ul className="bullet">
          <li>خامات مختارة بعناية</li>
          <li>جودة طباعة عالية وتقنيات حديثة لكل المنتجات الدعائية</li>
          <li>خدمة عملاء موثوقة وسريعة</li>
        </ul>
      </section>

      <section className="values grid slide-up">
        <div className="card value">
          <h3>الإبداع</h3>
          <p>تصميمات تنبض بالحياة وتروي قصتك.</p>
        </div>
        <div className="card value">
          <h3>الجودة</h3>
          <p>التزام بالخامات الممتازة ودقة التفاصيل.</p>
        </div>
        <div className="card value">
          <h3>التفرّد</h3>
          <p>كل عميل هو قصة مختلفة نستمتع بصناعتها.</p>
        </div>
        <div className="card value">
          <h3>العميل أولاً</h3>
          <p>رضاك هو معيار النجاح لدينا.</p>
        </div>
      </section>

      <section className="stats slide-up">
        <Counter to={10000} label="عميل سعيد" />
        <Counter to={20000} label="قطعة مباعة" />
        <Counter to={500} label="تصميم مختلف" />
        <Counter to={99} label="رضا العملاء %" />
      </section>
    </div>
  );
}



