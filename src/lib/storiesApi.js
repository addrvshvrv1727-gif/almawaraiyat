import { supabase, isSupabaseConfigured } from './supabase';
import { SEED_STORIES } from '../data/seedStories';

const LOCAL_STORIES_KEY = 'almawaraiyat_stories_v1';
const LOCAL_ADMIN_SESSION_KEY = 'almawaraiyat_preview_admin_session';
const LOCAL_DEMO_PASSWORD = 'admin';

export function calculateReadingTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function generateSlug(title = '') {
  const cleaned = title
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (cleaned) return cleaned;
  return `story-${Date.now().toString(36)}`;
}

function readLocalStories() {
  try {
    const raw = localStorage.getItem(LOCAL_STORIES_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORIES_KEY, JSON.stringify(SEED_STORIES));
      return [...SEED_STORIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_STORIES];
  } catch {
    return [...SEED_STORIES];
  }
}

function writeLocalStories(stories) {
  localStorage.setItem(LOCAL_STORIES_KEY, JSON.stringify(stories));
}

function sortByNewest(list) {
  return [...list].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

// ============================================================
// Auth Helpers
// ============================================================

export async function getAdminSession() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) return null;

    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id, display_name')
      .eq('user_id', data.session.user.id)
      .maybeSingle();

    if (!adminRow) return null;

    return {
      user: data.session.user,
      displayName: adminRow.display_name || 'أدهم',
      mode: 'supabase',
    };
  }

  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function signInAdmin({ email, password }) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error('بيانات الدخول غير صحيحة. تأكد من البريد الإلكتروني وكلمة المرور.');
    }

    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id, display_name')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (!adminRow) {
      await supabase.auth.signOut();
      throw new Error(
        'تم تسجيل الدخول لكن هذا الحساب غير مضاف بعد في جدول admin_users بقاعدة بيانات Supabase.'
      );
    }

    return {
      user: data.user,
      displayName: adminRow.display_name || 'أدهم',
      mode: 'supabase',
    };
  }

  if (password.trim() !== LOCAL_DEMO_PASSWORD) {
    throw new Error('كلمة مرور المعاينة غير صحيحة. استخدم: admin');
  }

  const session = {
    user: { email: email?.trim() || 'adham@preview.local' },
    displayName: 'أدهم',
    mode: 'preview',
  };
  localStorage.setItem(LOCAL_ADMIN_SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function signOutAdmin() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
  localStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
}

// ============================================================
// Stories Read
// ============================================================

export async function fetchPublishedStories() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('stories')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  return sortByNewest(readLocalStories().filter((s) => s.status === 'published'));
}

export async function fetchAllStoriesForAdmin() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('stories')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  return sortByNewest(readLocalStories());
}

export async function fetchStoryBySlug(slug, { allowDraft = false } = {}) {
  const decodedSlug = decodeURIComponent(slug);

  if (isSupabaseConfigured) {
    let query = supabase.from('stories').select('*').eq('slug', decodedSlug);
    if (!allowDraft) {
      query = query.eq('status', 'published');
    }
    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    return data || null;
  }

  const stories = readLocalStories();
  const found = stories.find(
    (s) => s.slug === decodedSlug && (allowDraft || s.status === 'published')
  );
  return found || null;
}

export async function incrementStoryViews(slug) {
  const decodedSlug = decodeURIComponent(slug);
  if (isSupabaseConfigured) {
    await supabase.rpc('increment_story_views', { story_slug: decodedSlug });
    return;
  }

  const stories = readLocalStories();
  const idx = stories.findIndex((s) => s.slug === decodedSlug);
  if (idx !== -1) {
    stories[idx] = { ...stories[idx], views: (stories[idx].views || 0) + 1 };
    writeLocalStories(stories);
  }
}

// ============================================================
// Stories Write (Admin Only)
// ============================================================

export async function saveStory(payload, existingId = null) {
  const now = new Date().toISOString();
  const cleanPayload = {
    title: payload.title.trim(),
    slug: generateSlug(payload.slug || payload.title),
    excerpt:
      payload.excerpt.trim() ||
      payload.content.trim().replace(/\s+/g, ' ').slice(0, 145) + '...',
    content: payload.content.trim(),
    category: payload.category || 'بيوت مسكونة',
    cover_url: payload.cover_url?.trim() || '/images/cover-villa.jpg',
    author_name: payload.author_name?.trim() || 'أدهم',
    reading_time: calculateReadingTime(payload.content),
    intensity: Math.min(5, Math.max(1, Number(payload.intensity) || 3)),
    featured: Boolean(payload.featured),
    status: payload.status === 'published' ? 'published' : 'draft',
  };

  if (isSupabaseConfigured) {
    if (cleanPayload.featured) {
      await supabase
        .from('stories')
        .update({ featured: false })
        .neq('id', existingId || '00000000-0000-0000-0000-000000000000');
    }

    if (existingId) {
      const { data, error } = await supabase
        .from('stories')
        .update(cleanPayload)
        .eq('id', existingId)
        .select()
        .single();
      if (error) {
        if (error.code === '23505') {
          throw new Error('الرابط المختصر (Slug) مستخدم لقصة أخرى. اختر اسماً مختلفاً.');
        }
        throw new Error(error.message);
      }
      return data;
    }

    const { data, error } = await supabase
      .from('stories')
      .insert(cleanPayload)
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new Error('الرابط المختصر (Slug) مستخدم لقصة أخرى. اختر اسماً مختلفاً.');
      }
      throw new Error(error.message);
    }
    return data;
  }

  const stories = readLocalStories();
  const conflict = stories.find(
    (s) => s.slug === cleanPayload.slug && s.id !== existingId
  );
  if (conflict) {
    cleanPayload.slug = `${cleanPayload.slug}-${Date.now().toString(36).slice(-4)}`;
  }

  let nextStories = stories;
  if (cleanPayload.featured) {
    nextStories = nextStories.map((s) => ({ ...s, featured: false }));
  }

  if (existingId) {
    let updatedItem = null;
    nextStories = nextStories.map((s) => {
      if (s.id === existingId) {
        updatedItem = { ...s, ...cleanPayload, updated_at: now };
        return updatedItem;
      }
      return s;
    });
    writeLocalStories(nextStories);
    return updatedItem;
  }

  const created = {
    id: `local-${Date.now().toString(36)}`,
    ...cleanPayload,
    views: 0,
    created_at: now,
    updated_at: now,
  };
  writeLocalStories([created, ...nextStories]);
  return created;
}

export async function toggleStoryStatus(story) {
  const nextStatus = story.status === 'published' ? 'draft' : 'published';
  return saveStory({ ...story, status: nextStatus }, story.id);
}

export async function toggleStoryFeatured(story) {
  return saveStory({ ...story, featured: !story.featured }, story.id);
}

export async function deleteStory(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('stories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const stories = readLocalStories().filter((s) => s.id !== id);
  writeLocalStories(stories);
}

// ============================================================
// Cover Upload
// ============================================================

export async function uploadStoryCover(file) {
  if (!file) throw new Error('لم يتم اختيار ملف صورة.');
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG / PNG / WebP).');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير جداً. الحد الأقصى 4 ميجابايت.');
  }

  if (isSupabaseConfigured) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `cover-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from('story-covers')
      .upload(fileName, file, { cacheControl: '3600', upsert: false });

    if (error) throw new Error(`فشل رفع الصورة: ${error.message}`);

    const { data } = supabase.storage.from('story-covers').getPublicUrl(fileName);
    return data.publicUrl;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
    reader.readAsDataURL(file);
  });
}

export function formatArabicDate(isoDate) {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function getIntensityLabel(intensity) {
  const map = {
    1: 'تشويق هادئ',
    2: 'غموض خفيف',
    3: 'رعب متوسط',
    4: 'مخيف جداً',
    5: 'لا تقرأه وحدك',
  };
  return map[intensity] || 'رعب متوسط';
}
