import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Rating({ storyId }) {
  const [list, setList] = useState([]);
  const key = 'rated-' + storyId;
  const [mine, setMine] = useState(
    () => Number(localStorage.getItem(key)) || 0
  );

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('ratings')
      .select('rating')
      .eq('story_id', storyId)
      .then(({ data }) => setList(data || []));
  }, [storyId]);

  if (!supabase) return null;

  const rate = async (n) => {
    if (mine) return;
    setMine(n);
    const { error } = await supabase
      .from('ratings')
      .insert({ story_id: storyId, rating: n });
    if (error) return setMine(0);
    localStorage.setItem(key, n);
    setList((old) => [...old, { rating: n }]);
  };

  const total = list.reduce((sum, r) => sum + r.rating, 0);
  const avg = list.length ? (total / list.length).toFixed(1) : null;

  return (
    <div style={{ textAlign: 'center', margin: '2rem 0' }}>
      <p>{mine ? 'شكرًا على تقييمك' : 'قيّم القصة'}</p>
      <div dir="rtl">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => rate(n)}
            aria-label={n + ' من 5'}
            style={{
              background: 'none',
              border: 0,
              fontSize: '2rem',
              cursor: 'pointer',
              color: n <= mine ? '#e0a354' : '#766f64',
            }}
          >
            ★
          </button>
        ))}
      </div>
      {avg && <p>المتوسط {avg} من 5 ({list.length} تقييم)</p>}
    </div>
  );
}
