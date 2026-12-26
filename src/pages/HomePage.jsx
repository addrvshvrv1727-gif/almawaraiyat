import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Eye, Search } from 'lucide-react';
import { fetchPublishedStories, formatArabicDate } from '../lib/storiesApi';
import { getBookmarkedSlugs, toggleBookmark } from '../lib/bookmarks';
import { STORY_CATEGORIES } from '../data/seedStories';
import StoryCard from '../components/StoryCard';
import IntensityMeter from '../components/IntensityMeter';
import HomeExtras from '../components/HomeExtras';

export default function HomePage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState(() => getBookmarkedSlugs());

  useEffect(() => {
    document.title = 'قصص الماورائيات — قصص رعب مصرية وعربية وأرشيف الغموض';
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

  const handleBookmark = (slug) => {
    const res = toggleBookmark(slug);
    setBookmarkedSlugs(res.slugs);
  };

  const featuredStory = useMemo(
    () => stories.find((s) => s.featured) || stories[0] || null,
    [stories]
  );

  const totalViews = useMemo(
    () => stories.reduce((sum, s) => sum + (Number(s.views) || 0), 0),
    [stories]
  );

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      const matchesCategory =
        selectedCategory === 'الكل' || story.category === selectedCategory;
      const matchesQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [stories, selectedCategory, searchQuery]);

  const activeCategories = useMemo(() => {
    const present = new Set(stories.map((s) => s.category));
    return STORY_CATEGORIES.filter((cat) => cat === 'الكل' || present.has(cat));
  }, [stories]);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-media">
          <img
            src="/images/hero-alley.jpg"
            alt="زقاق قديم مضاء بفانوس ليلي خافت"
            className="hero-image"
          />
          <div className="hero-scrim" />
        </div>

        <div className="container hero-inner">
          <div className="hero-content">
            <div className="hero-kicker">أرشيف قصص الرعب الأدبي</div>
            <h1 className="hero-title">الماورائيات</h1>
            <p className="hero-subtitle">
              حكايات البيوت المهجورة، طرق السفر الموحشة، والظلال التي لا تنتمي إلى عالمنا.
              مكتوبة لتُقرأ على مهل... بعد أن يهدأ كل شيء من حولك.
            </p>

            <div className="hero-actions">
              {featuredStory ? (
                <Link
                  to={`/story/${encodeURIComponent(featuredStory.slug)}`}
                  className="btn btn-primary"
                  id="hero-read-featured"
                >
                  <BookOpen size={17} />
                  ابدأ القراءة الآن
                </Link>
              ) : (
                <Link to="/library" className="btn btn-primary" id="hero-browse-library">
                  <BookOpen size={17} />
                  تصفّح القصص
                </Link>
              )}
              <Link to="/library" className="btn btn-secondary" id="hero-all-stories">
                استكشف المكتبة
                <ArrowLeft size={16} />
              </Link>
            </div>

            <div className="hero-meta-row">
              <div className="hero-stat">
                <span className="hero-stat-value">{stories.length.toLocaleString('ar-EG')}</span>
                <span className="hero-stat-label">قصة منشورة</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">{totalViews.toLocaleString('ar-EG')}</span>
                <span className="hero-stat-label">قراءة مسجلة</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">٢٤/٧</span>
                <span className="hero-stat-label">مفتوح بعد منتصف الليل</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Story Spread */}
      {featuredStory && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">اختيار المحرر</div>
                <h2 className="section-title">قصة الليلة</h2>
              </div>
              <Link to="/library" className="section-link">
                عرض كل القصص
                <ArrowLeft size={15} />
              </Link>
            </div>

            <article className="featured-spread">
              <div className="featured-cover-wrap">
                <img
                  src={featuredStory.cover_url}
                  alt={featuredStory.title}
                  className="featured-cover"
                />
              </div>

              <div className="featured-body">
                <div className="featured-meta">
                  <span className="meta-category">{featuredStory.category}</span>
                  <span className="meta-dot" />
                  <span>{formatArabicDate(featuredStory.created_at)}</span>
                  <span className="meta-dot" />
                  <span className="story-meta-inline">
                    <Clock size={14} />
                    {featuredStory.reading_time} دقائق
                  </span>
                </div>

                <h3 className="featured-title">{featuredStory.title}</h3>
                <p className="featured-excerpt">{featuredStory.excerpt}</p>

                <div className="featured-footer">
                  <Link
                    to={`/story/${encodeURIComponent(featuredStory.slug)}`}
                    className="btn btn-primary"
                    id="featured-story-cta"
                  >
                    اقرأ القصة كاملة
                    <ArrowLeft size={16} />
                  </Link>
                  <IntensityMeter level={featuredStory.intensity} showLabel />
                  <span className="story-meta-inline" style={{ color: 'var(--ink-muted)', fontSize: '0.84rem' }}>
                    <Eye size={14} />
                    {(featuredStory.views || 0).toLocaleString('ar-EG')}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* Stories Archive Grid */}
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">الأرشيف الكامل</div>
              <h2 className="section-title">أحدث الحكايات</h2>
            </div>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              {filteredStories.length} قصة
            </span>
          </div>

          <div className="toolbar">
            <div className="category-tabs" role="tablist" aria-label="تصنيفات القصص">
              {activeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-wrap">
              <Search size={16} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="ابحث في القصص..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="home-search-input"
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>جاري فتح صفحات الأرشيف...</p>
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state-title">لا توجد قصص مطابقة لبحثك</h3>
              <p className="empty-state-desc">
                جرّب تغيير التصنيف أو البحث بكلمة أخرى أقرب لعنوان القصة.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedCategory('الكل');
                  setSearchQuery('');
                }}
              >
                إظهار كل القصص
              </button>
            </div>
          ) : (
            <div className="story-grid">
              {filteredStories.map((story) => (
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

      <HomeExtras stories={stories} />
    </>
  );
}
