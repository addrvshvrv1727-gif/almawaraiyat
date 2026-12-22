import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked } from 'lucide-react';
import { fetchPublishedStories } from '../lib/storiesApi';
import { getBookmarkedSlugs, toggleBookmark } from '../lib/bookmarks';
import StoryCard from '../components/StoryCard';

export default function BookmarksPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState(() => getBookmarkedSlugs());

  useEffect(() => {
    document.title = 'المحفوظات — الماورائيات';
    let active = true;
    fetchPublishedStories()
      .then((data) => {
        if (active) setStories(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedStories = useMemo(
    () => stories.filter((story) => bookmarkedSlugs.includes(story.slug)),
    [stories, bookmarkedSlugs]
  );

  const handleBookmark = (slug) => {
    const res = toggleBookmark(slug);
    setBookmarkedSlugs(res.slugs);
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="section-eyebrow">قائمتك الخاصة</div>
          <h1 className="page-header-title">القصص المحفوظة</h1>
          <p className="page-header-desc">
            القصص التي احتفظت بها لتعود إليها لاحقاً. تُحفظ قائمتك محلياً في هذا المتصفح.
          </p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>جاري استرجاع محفوظاتك...</p>
            </div>
          ) : savedStories.length === 0 ? (
            <div className="empty-state">
              <BookMarked size={34} color="var(--accent-amber)" style={{ marginBottom: '0.8rem' }} />
              <h3 className="empty-state-title">قائمتك فارغة حالياً</h3>
              <p className="empty-state-desc">
                اضغط على أيقونة الحفظ فوق أي قصة لتجدها هنا جاهزة متى أردت قراءتها.
              </p>
              <Link to="/library" className="btn btn-primary">
                استكشف المكتبة
              </Link>
            </div>
          ) : (
            <div className="story-grid">
              {savedStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  bookmarked
                  onToggleBookmark={handleBookmark}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
