import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  calculateReadingTime,
  deleteStory,
  fetchAllStoriesForAdmin,
  formatArabicDate,
  generateSlug,
  getIntensityLabel,
  saveStory,
  signOutAdmin,
  toggleStoryFeatured,
  toggleStoryStatus,
  uploadStoryCover,
} from '../lib/storiesApi';
import { PRESET_COVERS, STORY_CATEGORIES } from '../data/seedStories';

const EDITOR_CATEGORIES = STORY_CATEGORIES.filter((c) => c !== 'الكل');

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'بيوت مسكونة',
  cover_url: '/images/cover-villa.jpg',
  author_name: 'أدهم',
  intensity: 3,
  featured: false,
  status: 'published',
};

export default function AdminDashboardPage({ session }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // list | editor
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3200);
  };

  const loadStories = async () => {
    setLoading(true);
    try {
      const data = await fetchAllStoriesForAdmin();
      setStories(data);
    } catch (err) {
      setError(err.message || 'تعذر تحميل القصص.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'لوحة الكاتب — الماورائيات';
    let active = true;
    fetchAllStoriesForAdmin()
      .then((data) => {
        if (active) setStories(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'تعذر تحميل القصص.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const published = stories.filter((s) => s.status === 'published').length;
    const drafts = stories.length - published;
    const views = stories.reduce((sum, s) => sum + (Number(s.views) || 0), 0);
    return { total: stories.length, published, drafts, views };
  }, [stories]);

  const wordCount = useMemo(
    () => form.content.trim().split(/\s+/).filter(Boolean).length,
    [form.content]
  );

  const readingTime = useMemo(
    () => calculateReadingTime(form.content),
    [form.content]
  );

  const openNewEditor = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setPreviewMode(false);
    setError('');
    setView('editor');
    window.scrollTo(0, 0);
  };

  const openEditEditor = (story) => {
    setEditingId(story.id);
    setForm({
      title: story.title || '',
      slug: story.slug || '',
      excerpt: story.excerpt || '',
      content: story.content || '',
      category: story.category || 'بيوت مسكونة',
      cover_url: story.cover_url || '/images/cover-villa.jpg',
      author_name: story.author_name || 'أدهم',
      intensity: Number(story.intensity) || 3,
      featured: Boolean(story.featured),
      status: story.status === 'published' ? 'published' : 'draft',
    });
    setSlugTouched(true);
    setPreviewMode(false);
    setError('');
    setView('editor');
    window.scrollTo(0, 0);
  };

  const handleTitleChange = (title) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : generateSlug(title),
    }));
  };

  const handleCoverUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const publicUrl = await uploadStoryCover(file);
      setForm((prev) => ({ ...prev, cover_url: publicUrl }));
      showToast('تم رفع الغلاف بنجاح.');
    } catch (err) {
      setError(err.message || 'فشل رفع الصورة.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSave = async (event, overrideStatus = null) => {
    event?.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('اكتب عنوان القصة أولاً.');
      return;
    }
    if (!form.content.trim()) {
      setError('محتوى القصة لا يمكن أن يكون فارغاً.');
      return;
    }

    setSaving(true);
    try {
      const statusToSave = overrideStatus || form.status;
      await saveStory({ ...form, status: statusToSave }, editingId);
      await loadStories();
      setView('list');
      showToast(
        statusToSave === 'published'
          ? editingId
            ? 'تم حفظ التعديلات ونشر القصة.'
            : 'تم نشر قصتك بنجاح!'
          : 'تم حفظ القصة كمسودة.'
      );
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء الحفظ.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (story) => {
    try {
      await toggleStoryStatus(story);
      await loadStories();
      showToast(
        story.status === 'published' ? 'تم تحويل القصة إلى مسودة.' : 'تم نشر القصة للقرّاء.'
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleFeatured = async (story) => {
    try {
      await toggleStoryFeatured(story);
      await loadStories();
      showToast(
        story.featured ? 'تم إلغاء تمييز القصة.' : 'تم تعيينها كقصة الليلة الرئيسية.'
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteStory(deleteTarget.id);
      setDeleteTarget(null);
      await loadStories();
      showToast('تم حذف القصة نهائياً.');
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const previewParagraphs = useMemo(
    () =>
      form.content
        .split(/\n{2,}|\r\n\r\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    [form.content]
  );

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Top Bar */}
      <div className="admin-header-bar">
        <div>
          <div className="section-eyebrow">استوديو النشر الخاص</div>
          <h1 className="page-header-title" style={{ marginBottom: '0.2rem' }}>
            أهلاً يا {session?.displayName || 'أدهم'}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
            اكتب قصصك الجديدة، راجع المسودات، وانشرها مباشرة لقرّاء «الماورائيات».
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          {view === 'list' ? (
            <button type="button" className="btn btn-primary" onClick={openNewEditor} id="admin-new-story-btn">
              <Plus size={17} />
              كتابة قصة جديدة
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setView('list')}
            >
              <ArrowRight size={16} />
              العودة للقائمة
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={handleLogout} id="admin-logout-btn">
            <LogOut size={16} />
            خروج
          </button>
        </div>
      </div>

      {/* Connection Status Notice */}
      <div
        className={`notice-box ${isSupabaseConfigured ? 'notice-sage' : 'notice-amber'}`}
        style={{ marginTop: '1.5rem', marginBottom: '0' }}
      >
        <Database size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
        <div>
          {isSupabaseConfigured ? (
            <span>
              <strong>متصل بقاعدة بيانات Supabase السحابية:</strong> كل قصة تنشرها تظهر فوراً
              لجميع القرّاء على الإنترنت.
            </span>
          ) : (
            <span>
              <strong>وضع المعاينة المحلية:</strong> التعديلات والقصص الجديدة تُحفظ في هذا
              المتصفح فقط حالياً. بمجرد إضافة مفاتيح Supabase في <code dir="ltr">.env.local</code> أو
              Vercel يتحول الموقع تلقائياً للنشر السحابي الكامل.
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="notice-box notice-crimson" style={{ marginTop: '1.1rem' }} role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
          <span>{error}</span>
        </div>
      )}

      {view === 'list' ? (
        <>
          {/* Stats */}
          <div className="admin-stats-grid">
            <div className="stat-card">
              <div className="stat-card-label">إجمالي القصص</div>
              <div className="stat-card-value">{stats.total.toLocaleString('ar-EG')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">منشورة للقرّاء</div>
              <div className="stat-card-value" style={{ color: '#a8d5b8' }}>
                {stats.published.toLocaleString('ar-EG')}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">مسودات</div>
              <div className="stat-card-value" style={{ color: 'var(--accent-amber)' }}>
                {stats.drafts.toLocaleString('ar-EG')}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">إجمالي القراءات</div>
              <div className="stat-card-value">{stats.views.toLocaleString('ar-EG')}</div>
            </div>
          </div>

          {/* Stories Table */}
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>جاري تحميل قصصك...</p>
            </div>
          ) : stories.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state-title">لا توجد قصص بعد</h3>
              <p className="empty-state-desc">ابدأ بكتابة أول قصة رعب على موقعك الآن.</p>
              <button type="button" className="btn btn-primary" onClick={openNewEditor}>
                <Plus size={16} />
                كتابة أول قصة
              </button>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>القصة</th>
                    <th>التصنيف</th>
                    <th>الحالة</th>
                    <th>المشاهدات</th>
                    <th>تاريخ الإضافة</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {stories.map((story) => (
                    <tr key={story.id}>
                      <td>
                        <div className="table-story-cell">
                          <img src={story.cover_url} alt="" className="table-thumb" />
                          <div>
                            <div className="table-story-title">{story.title}</div>
                            <div className="table-story-sub">
                              {story.reading_time} دقائق • {getIntensityLabel(story.intensity)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{story.category}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            story.status === 'published' ? 'status-published' : 'status-draft'
                          }`}
                        >
                          {story.status === 'published' ? 'منشورة' : 'مسودة'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--ink-secondary)' }}>
                        {(story.views || 0).toLocaleString('ar-EG')}
                      </td>
                      <td style={{ color: 'var(--ink-muted)', fontSize: '0.84rem' }}>
                        {formatArabicDate(story.created_at)}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className={`btn-icon ${story.featured ? 'active' : ''}`}
                            title={story.featured ? 'قصة الليلة الرئيسية' : 'تعيين كقصة الليلة'}
                            onClick={() => handleToggleFeatured(story)}
                          >
                            <Star size={15} fill={story.featured ? 'currentColor' : 'none'} />
                          </button>

                          <button
                            type="button"
                            className="btn-icon"
                            title={story.status === 'published' ? 'إرجاع لمسودة' : 'نشر القصة'}
                            onClick={() => handleToggleStatus(story)}
                          >
                            {story.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>

                          {story.status === 'published' && (
                            <Link
                              to={`/story/${encodeURIComponent(story.slug)}`}
                              className="btn-icon"
                              title="فتح القصة في الموقع"
                              target="_blank"
                            >
                              <ExternalLink size={15} />
                            </Link>
                          )}

                          <button
                            type="button"
                            className="btn-icon"
                            title="تعديل"
                            onClick={() => openEditEditor(story)}
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            type="button"
                            className="btn-icon"
                            title="حذف"
                            onClick={() => setDeleteTarget(story)}
                            style={{ color: '#e59292' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* Editor View */
        <form onSubmit={handleSave} style={{ marginTop: '1.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
              {editingId ? 'تعديل القصة' : 'كتابة قصة جديدة'}
            </h2>
            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${previewMode ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPreviewMode((p) => !p)}
              >
                <Eye size={15} />
                {previewMode ? 'العودة للتحرير' : 'معاينة كما يراها القارئ'}
              </button>
            </div>
          </div>

          <div className="editor-shell">
            {/* Main Editor / Preview Column */}
            <div className="editor-panel">
              {previewMode ? (
                <div>
                  <div className="section-eyebrow">{form.category}</div>
                  <h1 className="reader-title" style={{ color: 'var(--ink-primary)' }}>
                    {form.title || 'عنوان قصتك سيظهر هنا'}
                  </h1>
                  <p className="reader-excerpt" style={{ marginBottom: '2rem' }}>
                    {form.excerpt || 'ملخص تشويقي قصير يظهر في الصفحة الرئيسية.'}
                  </p>
                  <div className="reader-article font-serif" style={{ fontSize: '20px' }}>
                    {previewParagraphs.length === 0 ? (
                      <p style={{ color: 'var(--ink-muted)' }}>ابدأ بكتابة أحداث القصة...</p>
                    ) : (
                      previewParagraphs.map((p, i) => <p key={i}>{p}</p>)
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="form-field">
                    <label htmlFor="story-title" className="form-label">
                      عنوان القصة
                    </label>
                    <input
                      id="story-title"
                      type="text"
                      className="form-input"
                      placeholder="مثال: الشقة رقم ٧ في آخر الممر"
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="story-excerpt" className="form-label">
                      ملخص تشويقي قصير
                      <span className="form-hint" style={{ marginTop: 0 }}>يظهر على كارت القصة</span>
                    </label>
                    <textarea
                      id="story-excerpt"
                      className="form-textarea"
                      rows={2}
                      placeholder="سطر أو سطرين يشدان القارئ بدون حرق النهاية..."
                      value={form.excerpt}
                      onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    />
                  </div>

                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="story-content" className="form-label">
                      نص القصة الكامل
                      <span className="form-hint" style={{ marginTop: 0 }}>
                        {wordCount} كلمة • {readingTime} دقائق قراءة تقريباً
                      </span>
                    </label>
                    <textarea
                      id="story-content"
                      className="form-textarea story-editor-area"
                      placeholder={'ابدأ قصتك هنا...\n\nاترك سطراً فارغاً بين كل فقرة وأخرى لتظهر القصة بتنسيق مريح للقراءة.'}
                      value={form.content}
                      onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                    />
                    <p className="form-hint">
                      نصيحة: اترك سطراً فارغاً (Enter مرتين) لفصل الفقرات وجعل القراءة سلسة على الموبايل.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Sidebar Publishing Settings */}
            <aside className="editor-panel">
              <div className="form-field">
                <label className="form-label">غلاف القصة</label>
                <div className="cover-preview-box">
                  <img src={form.cover_url} alt="معاينة الغلاف" />
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleCoverUpload}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', marginBottom: '0.6rem' }}
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} />
                  {uploading ? 'جاري الرفع...' : 'رفع صورة من جهازك'}
                </button>

                <input
                  type="text"
                  className="form-input"
                  dir="ltr"
                  placeholder="أو الصق رابط صورة..."
                  value={form.cover_url}
                  onChange={(e) => setForm((prev) => ({ ...prev, cover_url: e.target.value }))}
                  style={{ fontSize: '0.82rem' }}
                />

                <div className="preset-covers-grid" aria-label="أغلفة جاهزة">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      className={`preset-cover-btn ${
                        form.cover_url === preset.url ? 'selected' : ''
                      }`}
                      title={preset.label}
                      onClick={() => setForm((prev) => ({ ...prev, cover_url: preset.url }))}
                    >
                      <img src={preset.url} alt={preset.label} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="story-category" className="form-label">
                  التصنيف
                </label>
                <select
                  id="story-category"
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                >
                  {EDITOR_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="story-intensity" className="form-label">
                  درجة الرعب
                  <span style={{ color: 'var(--accent-amber)', fontSize: '0.8rem' }}>
                    {getIntensityLabel(form.intensity)} ({form.intensity}/5)
                  </span>
                </label>
                <input
                  id="story-intensity"
                  type="range"
                  min={1}
                  max={5}
                  value={form.intensity}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, intensity: Number(e.target.value) }))
                  }
                  style={{ width: '100%', accentColor: 'var(--accent-crimson)' }}
                />
              </div>

              <div className="form-field">
                <label htmlFor="story-author" className="form-label">
                  اسم الكاتب
                </label>
                <input
                  id="story-author"
                  type="text"
                  className="form-input"
                  value={form.author_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, author_name: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="story-slug" className="form-label">
                  الرابط المختصر (Slug)
                </label>
                <input
                  id="story-slug"
                  type="text"
                  className="form-input"
                  dir="ltr"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                  style={{ fontSize: '0.84rem' }}
                />
              </div>

              <div className="form-field">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                  />
                  <span>تمييزها كـ «قصة الليلة» في الرئيسية</span>
                </label>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.4rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={(e) => handleSave(e, 'published')}
                  id="editor-publish-btn"
                >
                  <Save size={16} />
                  {saving ? 'جاري الحفظ...' : editingId ? 'حفظ ونشر التعديلات' : 'نشر القصة الآن'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={saving}
                  onClick={(e) => handleSave(e, 'draft')}
                  id="editor-draft-btn"
                >
                  حفظ كمسودة
                </button>
              </div>
            </aside>
          </div>
        </form>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 className="modal-title">حذف القصة؟</h3>
            <p className="modal-text">
              هل أنت متأكد من حذف «{deleteTarget.title}» نهائياً؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                إلغاء
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                نعم، احذفها
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={17} color="var(--accent-amber)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
