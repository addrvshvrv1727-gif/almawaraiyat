import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { fetchPublishedStories } from '../lib/storiesApi';
import { getBookmarkedSlugs, toggleBookmark } from '../lib/bookmarks';
import { STORY_CATEGORIES } from '../data/seedStories';
import StoryCard from '../components/StoryCard';

export default function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'الكل';

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState(() => getBookmarkedSlugs());

  useEffect(() => {
    document.title = 'مكتبة القصص — الماورائيات';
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

  const handleSelectCategory = (cat) => {
    if (cat === 'الكل') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleBookmark = (slug) => {
    const res = toggleBookmark(slug);
    setBookmarkedSlugs(res.slugs);
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stories.filter((story) => {
      const catMatch = selectedCategory === 'الكل' || story.category === selectedCategory;
      const queryMatch =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.content.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });

    const sorted = [...list];
    if (sortBy === 'views') {
      sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sortBy === 'intensity') {
      sorted.sort((a, b) => (b.intensity || 0) - (a.intensity || 0));
    } else if (sortBy === 'longest') {
      sorted.sort((a, b) => (b.reading_time || 0) - (a.reading_time || 0));
    } else {
      sorted.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return sorted;
  }, [stories, selectedCategory, searchQuery, sortBy]);

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="section-eyebrow">فهرس الماورائيات</div>
          <h1 className="page-header-title">مكتبة القصص</h1>
          <p className="page-header-desc">
            اختر نوع الرعب الذي يناسب ليلتك، أو ابحث عن حكاية معينة داخل الأرشيف الكامل.
          </p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div className="toolbar">
            <div className="category-tabs">
              {STORY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => handleSelectCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center' }}>
              <select
                className="select-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="ترتيب القصص"
                id="library-sort-select"
              >
                <option value="newest">الأحدث نشراً</option>
                <option value="views">الأكثر قراءة</option>
                <option value="intensity">الأشد رعباً</option>
                <option value="longest">الأطول وقتاً</option>
              </select>

              <div className="search-wrap" style={{ minWidth: '220px' }}>
                <Search size={16} className="search-icon" />
                <input
                  type="search"
                  className="search-input"
                  placeholder="ابحث بالعنوان أو النص..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  id="library-search-input"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>جاري تحميل المكتبة...</p>
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state-title">لم نعثر على قصص في هذا التصنيف بعد</h3>
              <p className="empty-state-desc">
                يمكنك اختيار تصنيف آخر أو العودة إلى كل القصص المتاحة.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  handleSelectCategory('الكل');
                  setSearchQuery('');
                }}
              >
                عرض جميع القصص
              </button>
            </div>
          ) : (
            <div className="story-grid">
              {filteredAndSorted.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  bookmarked={bookmarkedSlugs.includes(story.slug)}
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
