-- Owner, 1405/09/18: each product has its own one-screen page (/projects/<slug>)
-- with a short tagline, one or two lines, three labels and a button — new
-- fields on projects.items (lib/cms/registry.ts). Copy already saved from the
-- admin has items without them, so the shipped products get theirs here,
-- matched by slug, and only where the item has no tagline yet. Running it
-- again changes nothing.

UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{items}', (
      SELECT COALESCE(jsonb_agg(
        CASE
          WHEN item ? 'tagline' THEN item
          WHEN item->>'slug' = 'performance-evaluation' THEN item || jsonb_build_object(
            'tagline', 'ارزیابی شفاف، بازخورد روشن',
            'lead', 'هر فصل برای هر نفر یک کارنامه با نمرهٔ معیارها و روند سه‌ماهه، و برای مدیر جدول نتایج همهٔ تیم.',
            'features', E'کارنامهٔ فصلی\nجدول نتایج\nداشبورد شخصی',
            'cta', jsonb_build_object('label', 'گفت‌وگو دربارهٔ این سیستم', 'href', '/contact'))
          WHEN item->>'slug' = 'tama' THEN item || jsonb_build_object(
            'tagline', 'نوبت خودرو، بدون معطلی',
            'lead', 'پذیرش تا ترخیص خودرو در یک پنل برای نمایندگی، و یک اپ که مشتری در آن هر مرحله را می‌بیند.',
            'features', E'پنل نمایندگی\nاپ مشتری\nپیامک خودکار',
            'cta', jsonb_build_object('label', 'درخواست دموی تاما', 'href', '/services?service=tama'))
          WHEN item->>'slug' = 'organizational-intelligence' THEN item || jsonb_build_object(
            'tagline', 'کار تیم، در یک نگاه',
            'lead', 'کارها، پروژه‌ها و مهلت‌های سازمان روی یک میز: گانت هر نفر، پیشرفت هر پروژه و تقویم ماه.',
            'features', E'گانت کارها\nپروژه‌ها\nتقویم',
            'cta', jsonb_build_object('label', 'گفت‌وگو دربارهٔ میز کار', 'href', '/contact'))
          WHEN item->>'slug' = 'budgetyar' THEN item || jsonb_build_object(
            'tagline', 'بودجه در برابر عملکرد',
            'lead', 'بودجهٔ سالانهٔ نمایندگی با نسخه‌ها و سناریوهایش، و هر ماه مقایسهٔ عملکرد با بودجه؛ برای هر انحراف، علت و اقدام.',
            'features', E'داشبورد مالی\nسناریوی بودجه\nهشدار انحراف',
            'cta', jsonb_build_object('label', 'گفت‌وگو دربارهٔ بودجه‌یار', 'href', '/contact'))
          WHEN item->>'slug' = 'gam' THEN item || jsonb_build_object(
            'tagline', 'هر روز، یک گام نزدیک‌تر',
            'lead', 'پلنری برای هدف‌ها، عادت‌ها و برنامهٔ روز، با حالت تمرکزی که با هر جلسه یک گیاه می‌کارد.',
            'features', E'کارهای امروز\nتقویم\nحالت تمرکز',
            'cta', jsonb_build_object('label', 'گفت‌وگو دربارهٔ گام', 'href', '/contact'))
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'items') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:projects.items'
  AND jsonb_typeof(s."value"->'items') = 'array';
