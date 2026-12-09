-- Owner, 1405/09/18: the chess board joins the road chart as a fifth row
-- (its start year is still to be asked, so it is marked yearPending and the
-- page shows it without a number), and the chart's title says five. Both
-- only touch copy saved from the admin, and only where it is still the
-- shipped copy. Running it again changes nothing.

UPDATE "settings"
SET "value" = jsonb_set("value", '{milestones}', ("value"->'milestones') || jsonb_build_array(jsonb_build_object(
      'year', 1400, 'yearPending', true,
      'title', 'ریاست هیئت شطرنج لارستان', 'body', 'مسئولیت هیئت شطرنج شهرستان لارستان'))),
    "updated_at" = now()
WHERE "key" = 'content:about.path'
  AND jsonb_typeof("value"->'milestones') = 'array'
  AND NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements("value"->'milestones') m WHERE m->>'title' LIKE '%شطرنج%'
  );

UPDATE "settings"
SET "value" = jsonb_set("value", '{chartTitle}', '"پنج کار، هم‌زمان"'), "updated_at" = now()
WHERE "key" = 'content:about.band'
  AND "value"->>'chartTitle' = 'چهار کار، هم‌زمان';
