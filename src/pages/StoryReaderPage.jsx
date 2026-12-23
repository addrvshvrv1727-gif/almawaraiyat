import Rating from '../components/Rating';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Eye,
  Minus,
  Moon,
  Plus,
  Share2,
  SunMedium,
  Type,
} from 'lucide-react';
import {
  fetchPublishedStories,
  fetchStoryBySlug,
  formatArabicDate,
  incrementStoryViews,
} from '../lib/storiesApi';
import {
  getBookmarkedSlugs,
  getReaderPrefs,
  isBookmarked,
  saveReaderPrefs,
  toggleBookmark,
} from '../lib/bookmarks';
import IntensityMeter from '../components/IntensityMeter';
import StoryCard from '../components/StoryCard';

export default function StoryReaderPage() {
  const { slug } = useParams();
  const [story, setStory] = useState(null);
  const [loadedSlug, setLoadedSlug] = useState(null);
  const [related, setRelated] = useState([]);
  const [progress, setProgress] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState(() => getBookmarkedSlugs());
  const [copied, setCopied] = useState(false);
  const [prefs, setPrefs] = useState(() => getReaderPrefs());
  const viewedSlugRef = useRef(null);
  const loading = loadedSlug !== slug;

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;

    Promise.all([fetchStoryBySlug(slug), fetchPublishedStories()])
      .then(([found, all]) => {
        if (!active) return;
        setStory(found);
        setBookmarked(found ? isBookmarked(found.slug) : false);
        setRelated(
          all
            .filter((item) => item.slug !== decodeURIComponent(slug || ''))
            .slice(0, 3)
        );

        if (found) {
          document.title = `${found.title} — الماورائيات`;
          if (viewedSlugRef.current !== found.slug) {
            viewedSlugRef.current = found.slug;
            incrementStoryViews(found.slug).catch(() => {});
          }
        } else {
          document.title = 'القصة غير موجودة — الماورائيات';
        }
      })
      .finally(() => {
        if (active) setLoadedSlug(slug);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const updatePref = (patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveReaderPrefs(next);
      return next;
    });
  };

  const handleToggleCurrentBookmark = () => {
    if (!story) return;
    const res = toggleBookmark(story.slug);
    setBookmarked(res.bookmarked);
    setBookmarkedSlugs(res.slugs);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const paragraphs = useMemo(() => {
    if (!story?.content) return [];
    return story.content
      .split(/\n{2,}|\r\n\r\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [story]);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>جاري تجهيز القصة...</p>
      </div>
    );
  }

  if (!story) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h1 className="empty-state-title">هذه الصفحة اختفت في العتمة</h1>
            <p className="empty-state-desc">
              لم نجد قصة بهذا الرابط، ربما نُقلت إلى المسودات أو تغيّر عنوانها.
            </p>
            <Link to="/library" className="btn btn-primary">
              العودة إلى المكتبة
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={`reader-page theme-${prefs.theme}`}>
      <div
        className="reader-progress-track"
        role="progressbar"
        aria-label="تقدّم القراءة"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="reader-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      {/* Story Cover Header */}
      <header className="reader-hero">
        <img src={story.cover_url} alt={story.title} className="reader-hero-bg" />
        <div className="reader-hero-scrim" />

        <div className="reader-hero-inner">
          <Link to="/library" className="reader-back">
            <ArrowRight size={16} />
            العودة إلى المكتبة
          </Link>

          <div className="section-eyebrow">{story.category}</div>
          <h1 className="reader-title">{story.title}</h1>
          <p className="reader-excerpt">{story.excerpt}</p>

          <div className="reader-meta-strip">
            <span>بقلم: {story.author_name || 'أدهم'}</span>
            <span className="meta-dot" />
            <span>{formatArabicDate(story.created_at)}</span>
            <span className="meta-dot" />
            <span className="story-meta-inline">
              <Clock size={14} />
              {story.reading_time} دقائق قراءة
            </span>
            <span className="meta-dot" />
            <span className="story-meta-inline">
              <Eye size={14} />
              {(story.views || 0).toLocaleString('ar-EG')} قراءة
            </span>
            <span className="meta-dot" />
            <IntensityMeter level={story.intensity} showLabel />
          </div>
        </div>
      </header>

      {/* Reader Typography & Actions Toolbar */}
      <div className="reader-toolbar" role="region" aria-label="أدوات القراءة">
        <div className="reader-toolbar-inner">
          <div className="reader-controls-group">
            <button
              type="button"
              className="btn-icon"
              aria-label="تصغير الخط"
              onClick={() => updatePref({ fontSize: Math.max(16, prefs.fontSize - 2) })}
              id="reader-font-dec"
            >
              <Minus size={16} />
            </button>
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', minWidth: '42px', textAlign: 'center' }}>
              {prefs.fontSize}px
            </span>
            <button
              type="button"
              className="btn-icon"
              aria-label="تكبير الخط"
              onClick={() => updatePref({ fontSize: Math.min(30, prefs.fontSize + 2) })}
              id="reader-font-inc"
            >
              <Plus size={16} />
            </button>

            <button
              type="button"
              className={`btn-icon ${prefs.fontFamily === 'serif' ? 'active' : ''}`}
              title={prefs.fontFamily === 'serif' ? 'التبديل للخط العصري' : 'التبديل للخط الأدبي'}
              aria-label="تغيير نوع الخط"
              onClick={() =>
                updatePref({ fontFamily: prefs.fontFamily === 'serif' ? 'sans' : 'serif' })
              }
              id="reader-font-toggle"
            >
              <Type size={16} />
            </button>

            <button
              type="button"
              className={`btn-icon ${prefs.theme === 'sepia' ? 'active' : ''}`}
              title={prefs.theme === 'sepia' ? 'خلفية سوداء ليلية' : 'خلفية ورقية دافئة'}
              aria-label="تغيير إضاءة القراءة"
              onClick={() =>
                updatePref({ theme: prefs.theme === 'sepia' ? 'obsidian' : 'sepia' })
              }
              id="reader-theme-toggle"
            >
              {prefs.theme === 'sepia' ? <Moon size={16} /> : <SunMedium size={16} />}
            </button>
          </div>

          <div className="reader-controls-group">
            <button
              type="button"
              className={`btn btn-sm ${bookmarked ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleToggleCurrentBookmark}
              id="reader-bookmark-btn"
            >
              <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? 'محفوظة' : 'حفظ القصة'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleShare}
              id="reader-share-btn"
            >
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              {copied ? 'تم النسخ' : 'مشاركة'}
            </button>
          </div>
        </div>
      </div>

      {/* Story Content */}
      <div className="reader-body-wrap">
        <article
          className={`reader-article font-${prefs.fontFamily}`}
          style={{ fontSize: `${prefs.fontSize}px` }}
        >
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </article>

        <div className="ornament-divider" aria-hidden="true">◆</div>

        <div className="reader-end-mark">
          <div className="reader-end-mark-title">تمّت الحكاية</div>
          <p className="reader-end-mark-sub">
            تأكّد من أن النوافذ مغلقة... ثم اختر قصتك التالية.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleToggleCurrentBookmark}
            >
              <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? 'في محفوظاتك' : 'احفظ للعودة إليها'}
            </button>
            <Link to="/library" className="btn btn-primary">
              تصفّح المزيد من القصص
            </Link>
          </div>
        </div>
      </div>

 <Rating key={story.id} storyId={story.id} />  
      {/* Related Stories */}
      {related.length > 0 && (
        <section className="section" style={{ paddingTop: '1.5rem' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">لا تتوقف هنا</div>
                <h2 className="section-title">حكايات أخرى من الأرشيف</h2>
              </div>
            </div>

            <div className="story-grid">
              {related.map((item) => (
                <StoryCard
                  key={item.id}
                  story={item}
                  bookmarked={bookmarkedSlugs.includes(item.slug)}
                  onToggleBookmark={(s) => {
                    const res = toggleBookmark(s);
                    setBookmarkedSlugs(res.slugs);
                    if (s === story.slug) setBookmarked(res.bookmarked);
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
