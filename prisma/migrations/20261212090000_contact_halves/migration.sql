-- Owner, 1405/09: /contact became two halves on one screen, the channels as
-- small tiles. A long value (the LinkedIn URL) does not fit a tile, so
-- site.channels items got a `short` text (lib/cms/registry.ts). Copy saved
-- from the admin has no such field: the LinkedIn item gets the shipped one,
-- only where it has none. Running it again changes nothing.

UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{items}', (
      SELECT COALESCE(jsonb_agg(
        CASE
          WHEN item ? 'short' THEN item
          WHEN item->>'icon' = 'linkedin' THEN item || jsonb_build_object('short', 'صفحهٔ لینکدین')
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'items') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:site.channels'
  AND jsonb_typeof(s."value"->'items') = 'array';
