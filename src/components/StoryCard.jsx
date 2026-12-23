import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';

export default function StoryCard({ story, bookmarked = false, onToggleBookmark }) {
  const handleBookmarkClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (onToggleBookmark) {
      onToggleBookmark(story.slug);
    }
  };

  return (
    <Link
      to={`/story/${encodeURIComponent(story.slug)}`}
      className="story-card"
      id={`story-card-${story.slug}`}
    >
      <div className="story-card-cover-wrap">
        <img
          src={story.cover_url || '/images/cover-villa.jpg'}
          alt={story.title}
          className="story-card-cover"
          loading="lazy"
        />
      </div>

      <div className="story-card-body">
        <div className="story-card-eyebrow">{story.category}</div>
        <h3 className="story-card-title">{story.title}</h3>
        <div className="story-card-footer">
          <span>{Number(story.views || 0).toLocaleString('ar-EG')} قراءة</span>
          <span>{story.reading_time} د</span>
        </div>
      </div>

      {onToggleBookmark && (
        <button
          type="button"
          className={`story-card-bookmark ${bookmarked ? 'active' : ''}`}
          aria-label={bookmarked ? 'إزالة من المحفوظات' : 'حفظ القصة للقراءة لاحقاً'}
          onClick={handleBookmarkClick}
        >
          <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      )}
    </Link>
  );
}
