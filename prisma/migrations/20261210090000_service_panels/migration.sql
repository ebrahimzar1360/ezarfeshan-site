-- Owner, 1405/09: /services became picture panels — closed, a picture and a
-- short name; open, the problem struck through, one sentence, three labels
-- and the button. New fields on services.items (lib/cms/registry.ts): short,
-- pain, line, chips, image. Copy already saved from the admin has items
-- without them, so the shipped services get theirs here, matched by slug,
-- and only where the item has no short name yet. Running it again changes
-- nothing.

UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{items}', (
      SELECT COALESCE(jsonb_agg(
        CASE
          WHEN item ? 'short' THEN item
          WHEN item->>'slug' = 'dealership-diagnosis' THEN item || jsonb_build_object(
            'short', 'عارضه‌یابی نمایندگی',
            'pain', 'گزارش‌های نامنظم، کارهای وابسته به مدیر',
            'line', 'یک هفته کنار تیم شما؛ سه مشکل اصلی، با راه‌حل و شاخص.',
            'chips', E'جلسهٔ ۹۰ دقیقه‌ای\nیک هفته بررسی\nگزارش مکتوب',
            'image', jsonb_build_object('src', '/site-images/service-diagnosis-v1.webp', 'alt', 'گرهی در طنابی قرمز، درون حلقه‌ای طلایی؛ پس از گره، طناب سیمی طلایی و صاف می‌شود', 'width', 1600, 'height', 1600))
          WHEN item->>'slug' = 'tama' THEN item || jsonb_build_object(
            'short', 'استقرار تاما',
            'pain', 'خودروی معطل، مشتری بی‌خبر',
            'line', 'پذیرش تا ترخیص در یک پنل، و اپی که مشتری هر مرحله را در آن می‌بیند.',
            'chips', E'پنل نمایندگی\nاپ مشتری\nآموزش کارکنان',
            'image', jsonb_build_object('src', '/site-images/service-tama-v1.webp', 'alt', 'طنابی قرمز که از پنج حلقهٔ طلایی می‌گذرد و در هر حلقه طلایی‌تر می‌شود', 'width', 1600, 'height', 1600))
          WHEN item->>'slug' = 'systems-dashboard' THEN item || jsonb_build_object(
            'short', 'سیستم‌سازی و داشبورد',
            'pain', 'گزارش‌های پراکنده، شاخص‌های نامعلوم',
            'line', 'کارها مستند، مسئولیت‌ها روشن، و برای هر مدیر یک داشبورد.',
            'chips', E'مستندسازی فرآیند\nشاخص عملکرد\nداشبورد مدیریتی',
            'image', jsonb_build_object('src', '/site-images/service-systems-v1.webp', 'alt', 'نخ‌های درهم که به خط‌های طلایی منظم تبدیل می‌شوند', 'width', 1600, 'height', 1600))
          WHEN item->>'slug' = 'ai-workshop' THEN item || jsonb_build_object(
            'short', 'کارگاه هوش مصنوعی',
            'pain', 'هوش مصنوعی هست، روش به‌کارگیری‌اش نیست',
            'line', 'سه ساعت کار عملی با ابزارهای واقعی، روی گزارش و تحلیل خود شما.',
            'chips', E'کارگاه عملی\nمحرمانگی اطلاعات\nراهنمای کاربردی',
            'image', jsonb_build_object('src', '/site-images/service-ai-v1.webp', 'alt', 'نورونی از نخ: رشته‌های قرمز به گلوله‌ای از سیم طلایی می‌رسند و یک سیم طلایی از آن بیرون می‌رود', 'width', 1600, 'height', 1600))
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'items') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:services.items'
  AND jsonb_typeof(s."value"->'items') = 'array';
