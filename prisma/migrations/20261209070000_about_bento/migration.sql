-- Owner, 1405/09/18: the about page is one screen. The credentials now show
-- on it as a short mark and a caption (new fields in lib/cms/registry.ts).
-- Copy already saved from the admin has items without those fields, so the
-- shipped items get their mark and caption here, matched by title, and only
-- where the item has no mark yet. Running it again changes nothing.

UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{items}', (
      SELECT COALESCE(jsonb_agg(
        CASE
          WHEN item ? 'mark' THEN item
          WHEN item->>'title' = 'MBA' THEN item || '{"mark":"MBA","caption":"مدیریت"}'::jsonb
          WHEN item->>'title' = 'DBA' THEN item || '{"mark":"DBA","caption":"دکتری حرفه‌ای"}'::jsonb
          WHEN item->>'title' = 'دورهٔ تخصصی مارکتینگ' THEN item || '{"mark":"MKT","caption":"مارکتینگ"}'::jsonb
          WHEN item->>'title' = 'دورهٔ حرفه‌ای هوش مصنوعی' THEN item || '{"mark":"AI","caption":""}'::jsonb
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'items') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:about.credentials'
  AND jsonb_typeof(s."value"->'items') = 'array';

-- Two of today's roles were sentences; on one screen they wrap to three
-- lines. Shortened in the defaults; here only where the saved title is still
-- the shipped one.
UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{items}', (
      SELECT COALESCE(jsonb_agg(
        CASE item->>'title'
          WHEN 'فعال در فروش و پخش قطعات یدکی خودرو' THEN jsonb_set(item, '{title}', '"فروش و پخش قطعات یدکی"')
          WHEN 'فعال در حوزه مدیریت، سیستم‌سازی و هوش مصنوعی' THEN jsonb_set(item, '{title}', '"سیستم‌سازی و هوش مصنوعی"')
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'items') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:about.roles'
  AND jsonb_typeof(s."value"->'items') = 'array';
