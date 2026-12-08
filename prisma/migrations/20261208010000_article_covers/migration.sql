-- The owner's cover photographs for two articles (1405/09/17), generated to
-- the homepage magazine layout's prompt. Files: public/articles/covers/,
-- originals in brand-source/articles/. Only an article with no cover of its
-- own is touched — a cover set later in the admin always wins — and running
-- it again changes nothing.

UPDATE "articles"
SET "cover_image" = '/articles/covers/chatgpt-ads-business-opportunities-2026.webp',
    "cover_alt" = 'لپ‌تاپی روی میز کار با یک گفت‌وگوی هوش مصنوعی که یک پیام تبلیغاتی طلایی در آن برجسته است',
    "updated_at" = now()
WHERE "slug" = 'chatgpt-ads-business-opportunities-2026' AND COALESCE("cover_image", '') = '';

UPDATE "articles"
SET "cover_image" = '/articles/covers/system-building-for-the-overloaded-manager.webp',
    "cover_alt" = 'میز کار دونیمه: یک سو کاغذهای پراکنده و تلفن، سوی دیگر دفتر و پرونده‌های مرتب',
    "updated_at" = now()
WHERE "slug" = 'system-building-for-the-overloaded-manager' AND COALESCE("cover_image", '') = '';
