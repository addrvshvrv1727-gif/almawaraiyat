import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';

const css = `
.x-title { border-inline-start: 4px solid var(--accent-amber); padding-inline-start: .8rem; margin: 3rem 0 1.2rem; }
.x-row { display: flex; align-items: center; gap: 1rem; padding: 1rem; margin-bottom: .8rem;
  background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 12px; }
.x-num { font-size: 1.8rem; font-weight: 700; min-width: 2rem; text-align: center; color: var(--ink-muted); }
.x-num.top { color: var(--accent-amber-bright); }
.x-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: .8rem; margin-top: 3rem; }
.x-box { text-align: center; padding: 1.2rem; border: 1px solid var(--border-subtle); border-radius: 12px; }
.x-box strong { display: block; font-size: 1.8rem; color: var(--accent-amber-bright); }
.x-faq { border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem; margin-bottom: .8rem; }
.x-faq summary { cursor: pointer; }
.x-faq p { margin-top: .6rem; color: var(--ink-secondary); }
`;

const faq = [
  ['هل القصص حقيقية؟', 'القصص أعمال أدبية للترفيه، وأي تشابه مع أشخاص أو أحداث حقيقية صدفة.'],
  ['هل القراءة مجانية؟', 'أيوه، تقدر تقرأ القصص من غير تسجيل.'],
  ['إزاي أحفظ قصة أرجع لها؟', 'اضغط على علامة الحفظ، وهتلاقيها في صفحة المحفوظات على نفس الجهاز.'],
];

const num = (n) => Number(n || 0).toLocaleString('ar-EG');

export default function HomeExtras({ stories }) {
  if (!stories.length) return null;

  const top = [...stories].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
  const categories = new Set(stories.map((s) => s.category)).size;
  const views = stories.reduce((sum, s) => sum + (Number(s.views) || 0), 0);

  return (
    <section className="section">
      <style>{css}</style>
      <div className="container">
        <h2 className="section-title x-title">الأكثر قراءة</h2>
        {top.map((s, i) => (
          <Link key={s.id} to={`/story/${encodeURIComponent(s.slug)}`} className="x-row">
            <span className={i < 3 ? 'x-num top' : 'x-num'}>{num(i + 1)}</span>
            <span>
              <strong>{s.title}</strong>
              <br />
              <small>
                <Eye size={13} /> {num(s.views)}
              </small>
            </span>
          </Link>
        ))}

        <div className="x-grid">
          <div className="x-box"><strong>{num(stories.length)}</strong>قصة منشورة</div>
          <div className="x-box"><strong>{num(categories)}</strong>تصنيف</div>
          <div className="x-box"><strong>{num(views)}</strong>قراءة</div>
          <div className="x-box"><strong>مجانًا</strong>بدون تسجيل</div>
        </div>

        <h2 className="section-title x-title">أسئلة شائعة</h2>
        {faq.map(([q, a]) => (
          <details key={q} className="x-faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
