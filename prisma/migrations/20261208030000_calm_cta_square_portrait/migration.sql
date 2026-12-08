-- Owner, 1405/09/17: the experience strip shows the square portrait, and the
-- homepage's closing invitation becomes the calm model with new copy and a
-- second link to /services. The defaults changed in lib/cms/registry.ts; this
-- carries the same change into copy already saved from the admin — but only
-- where the saved value is still the old shipped one, so an edit made in the
-- admin is left alone. Running it again changes nothing.

UPDATE "settings"
SET "value" = jsonb_set("value", '{image}',
      jsonb_build_object('src', '/photos/portrait-square.jpg', 'alt', "value"->'image'->>'alt', 'width', 620, 'height', 620)),
    "updated_at" = now()
WHERE "key" = 'content:home.experience'
  AND "value"->'image'->>'src' = '/photos/portrait-studio.jpg';

UPDATE "settings"
SET "value" = "value" || jsonb_build_object(
      'title', 'بیایید دربارهٔ کسب‌وکارتان حرف بزنیم',
      'text', 'اگر کسب‌وکارتان به نظم بیشتر، سیستم بهتر یا استفادهٔ کاربردی از هوش مصنوعی نیاز دارد، اولین گفت‌وگو هزینه‌ای ندارد.',
      'secondary', jsonb_build_object('label', 'خدمات را ببینید', 'href', '/services')),
    "updated_at" = now()
WHERE "key" = 'content:home.cta'
  AND "value"->>'title' = 'برای گفت‌وگو آماده‌ام';
