# الماورائيات — منصة عربية لنشر وقراءة قصص الرعب

موقع متكامل باللغة العربية (`RTL`) لنشر وقراءة قصص الرعب الأدبي، مبني بـ **React + Vite + Vanilla CSS** وجاهز للربط المباشر بـ **Supabase** (قاعدة بيانات + تسجيل دخول + رفع أغلفة) والرفع المجاني على **Vercel**.

---

## المميزات الرئيسية

- **تصميم ليلي أدبي مريح للعين:** ألوان هادئة (Obsidian + Amber + Antique Bone) مع خطوط `Amiri` و `IBM Plex Sans Arabic`.
- **تجربة قراءة متقدمة:** شريط تقدّم القراءة، تكبير/تصغير الخط، تبديل نوع الخط (أدبي / عصري)، وضع ورق ليلي دافئ (Sepia Night)، حفظ القصص (Bookmarks)، ومشاركة الرابط.
- **مكتبة وتصنيفات:** بحث مباشر في العنوان والمحتوى، فلترة حسب التصنيف، وترتيب (الأحدث / الأكثر قراءة / الأشد رعباً / الأطول).
- **لوحة كاتب محمية بكلمة سر (`/admin`):**
  - كتابة وتعديل وحذف القصص مع معاينة فورية كما يراها القارئ.
  - تحويل بين «منشورة» و«مسودة»، وتعيين «قصة الليلة» في الصفحة الرئيسية.
  - رفع صور أغلفة مباشرة إلى **Supabase Storage** أو اختيار غلاف جاهز.
  - حساب عدد الكلمات ووقت القراءة المتوقع تلقائياً.
- **حماية حقيقية (RLS):** القرّاء يشاهدون القصص المنشورة فقط، والمشرف المضاف في جدول `admin_users` هو الوحيد المسموح له بالإضافة أو التعديل أو الحذف.

---

## خطوات التشغيل المحلي (وضع المعاينة)

```bash
npm install
npm run dev
```

في حال لم تضف مفاتيح Supabase بعد، يعمل الموقع تلقائياً بوضع **المعاينة المحلية** مع 4 قصص افتتاحية جاهزة:
- ادخل إلى `/admin` باستخدام كلمة المرور: `admin`
- يمكنك تجربة كتابة قصص جديدة وتعديلها وحفظها في المتصفح فوراً.

---

## خطوات النشر الحقيقي أونلاين (Supabase + Vercel)

### 1) إعداد قاعدة البيانات على Supabase (مجاني)
1. أنشئ مشروعاً جديداً على [supabase.com](https://supabase.com).
2. افتح **SQL Editor** والصق محتوى الملف [`supabase/schema.sql`](supabase/schema.sql) بالكامل واضغط **Run**.
   - سيتم إنشاء جدول `stories`، وجدول `admin_users`، وسياسات الحماية RLS، وحاوية الصور `story-covers`، و4 قصص افتتاحية.
3. اذهب إلى **Authentication → Users → Add User** وأنشئ حسابك الشخصي (بريدك + كلمة مرور قوية).
4. انسخ الـ `User UID` الخاص بحسابك وشغّل هذا الأمر في **SQL Editor**:
   ```sql
   insert into public.admin_users (user_id, display_name)
   values ('ضع_هنا_USER_UID', 'أدهم');
   ```
5. من **Project Settings → API** انسخ:
   - `Project URL`
   - `anon public key`

### 2) تشغيل الاتصال محلياً (اختياري)
انسخ `.env.example` إلى `.env.local` وضع القيمتين:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### 3) الرفع المجاني على Vercel
1. ارفع هذا المجلد إلى مستودع GitHub.
2. ادخل إلى [vercel.com](https://vercel.com) واضغط **Add New → Project** واختر المستودع.
3. في قسم **Environment Variables** أضف:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. اضغط **Deploy**. ملف `vercel.json` جاهز بالفعل لدعم كل الروابط الداخلية وحماية الرؤوس الأمنية.

---

## هيكل المشروع

```text
almawaraiyat/
├── public/images/         # أغلفة وصور فنية عالية الجودة
├── supabase/schema.sql    # سكريبت إعداد قاعدة البيانات وRLS والتخزين
├── src/
│   ├── components/        # Navbar, Footer, StoryCard, IntensityMeter, ProtectedRoute
│   ├── data/              # التصنيفات والأغلفة الجاهزة والقصص الافتتاحية
│   ├── lib/               # supabase.js, storiesApi.js, bookmarks.js
│   ├── pages/             # Home, Library, Bookmarks, StoryReader, AdminLogin, AdminDashboard
│   ├── App.jsx
│   └── index.css          # نظام التصميم الكامل (Vanilla CSS)
├── .env.example
├── vercel.json
└── README.md
```
