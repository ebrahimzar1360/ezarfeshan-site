-- Owner, 1405/09: the chess board chair started in 1404. The milestone was
-- saved with `yearPending` (no number, empty track). Saved copy gets the
-- year only where that row is still pending, so a year entered in the admin
-- is left alone. Running it again changes nothing.

UPDATE "settings" s
SET "value" = jsonb_set(s."value", '{milestones}', (
      SELECT COALESCE(jsonb_agg(
        CASE
          WHEN item->>'title' LIKE '%شطرنج%' AND (item->>'yearPending')::boolean IS TRUE
            THEN item || jsonb_build_object('year', 1404, 'yearPending', false)
          ELSE item
        END ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(s."value"->'milestones') WITH ORDINALITY AS t(item, ord)
    )),
    "updated_at" = now()
WHERE s."key" = 'content:about.path'
  AND jsonb_typeof(s."value"->'milestones') = 'array';
