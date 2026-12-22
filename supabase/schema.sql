-- ============================================================
-- قاعدة بيانات موقع «الماورائيات» على Supabase
-- انسخ هذا الملف بالكامل وشغّله داخل SQL Editor في Supabase
-- ============================================================

-- 1) تفعيل الإضافة اللازمة لتوليد UUID
create extension if not exists "pgcrypto";

-- 2) جدول حسابات المشرفين (الكتّاب المصرّح لهم فقط بالنشر)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text default 'أدهم',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Admins can view own row"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- دالة مساعدة للتحقق هل المستخدم الحالي مشرف
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 3) جدول القصص الرئيسي
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null,
  category text not null default 'بيوت مسكونة',
  cover_url text not null default '/images/cover-villa.jpg',
  author_name text not null default 'أدهم',
  reading_time integer not null default 4,
  intensity integer not null default 3 check (intensity between 1 and 5),
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_stories_status_created on public.stories (status, created_at desc);
create index if not exists idx_stories_category on public.stories (category);
create index if not exists idx_stories_slug on public.stories (slug);

-- تحديث عمود updated_at تلقائياً عند أي تعديل
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_stories_updated_at on public.stories;
create trigger trg_stories_updated_at
  before update on public.stories
  for each row execute function public.handle_updated_at();

-- 4) سياسات الحماية (Row Level Security)
alter table public.stories enable row level security;

-- القراء (الجميع) يقرأون القصص المنشورة فقط
create policy "Public can read published stories"
  on public.stories
  for select
  using (status = 'published' or public.is_admin());

-- المشرف فقط يمكنه الإضافة
create policy "Admins can insert stories"
  on public.stories
  for insert
  to authenticated
  with check (public.is_admin());

-- المشرف فقط يمكنه التعديل
create policy "Admins can update stories"
  on public.stories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- المشرف فقط يمكنه الحذف
create policy "Admins can delete stories"
  on public.stories
  for delete
  to authenticated
  using (public.is_admin());

-- 5) دالة آمنة لزيادة عدد المشاهدات من أي قارئ بدون فتح صلاحية التعديل
create or replace function public.increment_story_views(story_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.stories
  set views = views + 1
  where slug = story_slug and status = 'published';
end;
$$;

grant execute on function public.increment_story_views(text) to anon, authenticated;

-- 6) حاوية تخزين أغلفة القصص (Storage Bucket)
insert into storage.buckets (id, name, public)
values ('story-covers', 'story-covers', true)
on conflict (id) do nothing;

create policy "Anyone can view story covers"
  on storage.objects
  for select
  using (bucket_id = 'story-covers');

create policy "Admins can upload story covers"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'story-covers' and public.is_admin());

create policy "Admins can update story covers"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'story-covers' and public.is_admin());

create policy "Admins can delete story covers"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'story-covers' and public.is_admin());

-- ============================================================
-- خطوة تفعيل المشرف (نفّذها بعد إنشاء حسابك من Authentication > Users):
--
-- insert into public.admin_users (user_id, display_name)
-- values ('ضع_هنا_USER_UUID_الخاص_بحسابك', 'أدهم');
-- ============================================================

-- 7) قصص افتتاحية تجريبية (اختياري — يمكنك تعديلها أو حذفها من لوحة الكاتب)
insert into public.stories (slug, title, excerpt, content, category, cover_url, author_name, reading_time, intensity, featured, status, views)
values
(
  'villa-14-zamalek',
  'الفيلا رقم ١٤ بالزمالك',
  'نافذة واحدة في الطابق العلوي لا ينطفئ ضوؤها أبداً، رغم أن عدّاد الكهرباء مرفوع من الفيلا منذ سبعة عشر عاماً.',
  E'كان شارع الجزيرة هادئاً على غير عادته في تلك الليلة الشتوية من عام ٢٠١٩، كأن المدينة قررت أن تكتم أنفاسها دفعة واحدة. وقفت أمام البوابة الحديدية الصدئة للفيلا رقم ١٤، أراجع العنوان المكتوب في المذكرة الورقية الصفراء التي ورثتها عن جدي قبل وفاته بأسبوع.\n\nلم تكن هناك لافتة للبيع، ولا حارس، ولا حتى صوت كلاب شاردة كما هو معتاد في الشوارع المجاورة. فقط ضباب خفيف يتلوى بين أوراق النخيل العالية، ونافذة واحدة وحيدة في الدور الثالث يرتجف خلف زجاجها ضوء كهرماني خافت، يشبه إلى حدٍّ مخيف لهب شمعة على وشك الانطفاء.\n\nقال لي البقال العجوز على ناصية الشارع وهو يناولني علبة الكبريت بيد مرتجفة: «لو دخلت، أوعى تطلّع لفوق لما تسمع صوت الخطوات على البلاط». سألته بسخرية خافتة: «وهي مين ساكن فوق؟» فلم يرد، واكتفى بإغلاق ضلفة المحل الخشبية قبل موعده بساعة كاملة.\n\nدفعت البوابة فانفتحت بصوت صرير حاد أيقظ سرب غربان كان نائماً فوق السور. كانت الحديقة مليئة بأحجار مكسورة ورائحة تراب مبلل وشيء آخر أقدم... رائحة بخور محترق منذ زمن بعيد. صعدت الدرج الرخامي بخطى مترددة، وكلما اقتربت من الباب الرئيسي شعرت بأن برودة غريبة تخرج من الشقوق الخشبية، برودة لا تشبه برد الشتاء.\n\nوجدت المفتاح النحاسي في جيبي يبرد فجأة حتى كاد يؤلمني. أدرته في القفل، فسقط الغبار المتراكم فوق كتفي، وانكشفت الصالة الكبيرة غارقة في عتمة كثيفة. لم تكن الأثاثات مغطاة بملاءات بيضاء كما ظننت؛ كانت كل قطعة في مكانها تماماً، وفنجان قهوة بارد موضوع على الطاولة الوسطى كأن صاحبه نهض منذ لحظات فقط.\n\nحينئذٍ سمعت الصوت. ثلاث طرقات منتظمة على السقف الخشبي فوقي، تلتها خطوات حافية تتحرك ببطء شديد من أقصى الممر إلى أعلى السلم مباشرة.\n\nرفعت المصباح الصغير رغم تحذير العجوز، وسلّطت ضوءه نحو الدور الثالث. لم أرَ أحداً، لكن الضوء الكهرماني الذي كنت أراه من الشارع انطفأ فجأة... وفي اللحظة نفسها، شعرت بأنفاس باردة تمر خلف أذني وهمس واضح يعرف اسمي الكامل:\n\n«إنت اتأخرت يا أدهم... القهوة بردت.»',
  'بيوت مسكونة',
  '/images/cover-villa.jpg',
  'أدهم',
  4,
  4,
  true,
  'published',
  1248
),
(
  'km-83-desert-road',
  'كيلومتر ٨٣ على الصحراوي',
  'كل ليلة بعد الثانية صباحاً، تظهر أضواء حمراء لسيارة تقود أمامك بنفس سرعتك... وحين تبطئ، تقترب هي من الخلف.',
  E'القاعدة الأولى التي يعرفها كل سائق يسافر على طريق القاهرة–الإسكندرية الصحراوي في الشتاء: إذا نزل الضباب الكثيف بعد الكيلومتر ٧٠، لا تتوقف مهما رأيت على جانب الطريق.\n\nكنت أقود عائداً وحدي بعد يوم عمل طويل، والمذياع يلتقط تشويشاً متقطعاً بين محطتين. السماء سوداء تماماً بلا قمر، وعمود الإنارة الوحيد الذي مررت به ألقى دائرة صفراء مرتعشة فوق الرمل المتسلل على الأسفلت.\n\nعند علامة الكيلومتر ٨٣ لمحت ضوءين أحمرين صغيرين يبتعدان أمامي وسط الشبورة. تنفّست بارتياح غريب؛ فمجرد وجود إنسان آخر على هذا الطريق الموحش يخفف ثقل الصمت. رفعت سرعتي قليلاً لألحق به، لكن المسافة بيننا لم تتقلص سنتيمتراً واحداً.\n\nتجاوزت مئة وعشرين، ثم مئة وأربعين، والضوءان الأحمران ما زالا على البعد نفسه تماماً كأنهما مرسومان على زجاج سيارتي الأمامي. ضغطت الفرامل فجأة لأتأكد مما أرى.\n\nانطفأت الأضواء الحمراء أمامي في لحظة واحدة.\n\nتوقفت أنفاسي. أعدت تشغيل النور العالي، فلم يكن أمامي سوى طريق فارغ يلتهمه الضباب من الجهتين. لم يمرّ وقت كافٍ لتبتلع المنحنيات سيارة بهذه السرعة. ضحكت بتوتر محاولاً إقناع نفسي بأنني مرهق وأهلوس.\n\nلكن حين رفعت عيني إلى المرآة العلوية، تجمدت يداي فوق المقود.\n\nكان هناك ضوءان أبيضان خافتان يلتصقان بصدام سيارتي الخلفي، دون صوت محرك... ودون أي سيارة خلف الزجاج حين التفتُّ بسرعة.\n\nوحين نظرت مجدداً إلى المرآة، رأيت ظلاً طويلاً يجلس في المقعد الخلفي لسيارتي، ويضع يده الشاحبة على الكرسي الذي بجانبي.',
  'رعب طرق',
  '/images/cover-desert.jpg',
  'أدهم',
  3,
  5,
  false,
  'published',
  932
),
(
  'perfumer-mirror',
  'مرآة العطّار',
  'اشترى مرآة نحاسية قديمة من سوق الأنتيكات، لكنه اكتشف متأخراً أن انعكاسه فيها يتأخر عنه بثلاث ثوانٍ.',
  E'لم أكن أؤمن قط بحكايات الأغراض الملعونة؛ كنت أراها مجرد حيل يستخدمها بائعو التحف لرفع سعر قطعة صدئة لا تستحق ربع ثمنها. لذلك حين وقعت عيني على تلك المرآة النحاسية المستندة إلى جدار متآكل في حارة جانبية خلف الغورية، ابتسمت واشتريتها فوراً.\n\nإطارها المنقوش يحمل زخارف غريبة لا تشبه الأرابيسك المعتاد، وزجاجها معتم قليلاً كأنه احتفظ بدخان مئات الشموع التي أضيئت أمامه عبر السنين.\n\nفي الليلة الأولى، وضعتها في غرفتي وأشعلت شمعة قرب النافذة بعدما انقطعت الكهرباء. وقفت أمشّط شعري أمامها بلامبالاة، ثم أنزلت يدي لأطفئ الشمعة... لكن الصورة داخل المرآة ظلّت تمشّط شعرها للحظات قصيرة بعد أن توقفت.\n\nانقبض صدري، وتراجعت خطوة إلى الوراء. في المرآة، ظلّ انعكاسي واقفاً في مكانه ينظر إليَّ بنظرة فارغة باردة، ثم تراجع متأخراً عني بثلاث ثوانٍ كاملة.\n\nألقيت عليها ملاءة ثقيلة وقررت التخلص منها في الصباح. لكن عند الثالثة فجراً أيقظني صوت احتكاك خفيف كأظافر تمرّ ببطء على زجاج قديم. كان الهواء في الغرفة ساكناً تماماً، ومع ذلك انزلقت الملاءة وحدها عن سطح المرآة.\n\nتسمّرت في سريري ولم أجرؤ على التنفس. كانت المرآة تعكس الغرفة كما هي... السرير، الستارة الحمراء، الشمعة المطفأة، وكل شيء في مكانه.\n\nعدا أمر واحد مرعب: الشخص الذي يرقد داخل سريري في المرآة، كان مستيقظاً، يبتسم باتساع، وينهض الآن ببطء متجهاً نحو السطح الزجاجي ليخرج منه.',
  'أشياء ملعونة',
  '/images/cover-mirror.jpg',
  'أدهم',
  4,
  4,
  false,
  'published',
  784
),
(
  'midnight-felucca',
  'فلوكة منتصف الليل',
  'قارب خشبي واحد بلا مراكبي يعبر النيل كل ليلة ضبابية... ويحمل معه فانوساً لا يطفئه الريح ولا المطر.',
  E'يقول الصيادون القدامى عند المرسى القديم إن النيل لا يغضب بصوت عالٍ، بل يسكت. وحين يسكت الماء تماماً حتى لا تسمع ضربة موجة على الطين، اعلم أن الفلوكة السوداء في طريقها إلينا.\n\nسمعت القصة عشرات المرات وأنا صغير، وظننتها خرافة اخترعها الآباء لمنعنا من السباحة ليلاً. لكن في خريف ذلك العام، حين عملت مراسلاً صحفياً لتغطية اختفاء شابين قرب الجيزة، اضطررت للبقاء على الضفة حتى الواحدة بعد منتصف الليل.\n\nكان الضباب يبتلع الأضواء البعيدة للمدينة، والماء أسود لامعاً كمرآة من الزيت. فجأة، التمع ضوء كهرماني صغير في قلب العتمة، وتسلل قارب خشبي قديم خارجاً من بين أعواد البوص بصمت مخيف.\n\nمقعداه فارغان، والمجدافان مثبّتان في مكانهما، والفانوس المعلق في مقدمة المركب يتأرجح بخفة في عكس اتجاه الريح. لم يكد القارب يقترب من الضفة حتى انبعث من داخله صوت همهمة خافتة، تشبه غناءً جنائزياً بلغة أعرف إيقاعها ولا أفهم كلماتها.\n\nاقتربت ببطء وأخرجت هاتفي لألتقط صورة واحدة، لكن الشاشة أظلمت فوراً رغم أن البطارية كانت ممتلئة. وفي اللحظة نفسها توقف القارب على بُعد ذراعين من حذائي، ومالت جوانبه كأن أحداً نهض واقفاً بداخله.\n\nلم أرَ وجهاً... لكنني رأيت على سطح الماء المظلم، أسفل انعكاس الفانوس مباشرة، خمس أيدٍ شاحبة تلتف ببطء حول حافة الخشب.\n\nوهمس صوت مألوف جداً من داخل الضباب:\n\n«مكانك فاضي يا صاحبي... تعالى، مش هتطوّل.»',
  'حكايات نيلية',
  '/images/cover-nile.jpg',
  'أدهم',
  3,
  3,
  false,
  'published',
  615
)
on conflict (slug) do nothing;
