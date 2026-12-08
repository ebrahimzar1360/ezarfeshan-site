-- The homepage figures moved into the experience strip (owner, 1405/09/17),
-- where they sit on one line as «۲۵+ سال در صنعت خودرو». The defaults were
-- shortened in lib/cms/registry.ts; this shortens the same two labels in copy
-- already saved from the admin. Only these exact labels are touched, and
-- running it again changes nothing.

UPDATE "settings"
SET "value" = replace(replace("value"::text,
      '"label": "تجربه در صنعت خودرو"', '"label": "در صنعت خودرو"'),
      '"label": "فعالیت در قطعات یدکی خودرو"', '"label": "در قطعات یدکی خودرو"')::jsonb,
    "updated_at" = now()
WHERE "key" = 'content:home.metrics';
