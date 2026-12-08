-- The organizational-intelligence project is renamed «میز کار هوشمند»
-- (owner, 1405/09/17). The code default is changed in lib/cms/registry.ts;
-- this renames the title in copy already saved from the admin. Only the exact
-- JSON title is touched, and running it again changes nothing.

UPDATE "settings"
SET "value" = replace("value"::text, '"title": "اپلیکیشن هوش سازمانی"', '"title": "میز کار هوشمند"')::jsonb,
    "updated_at" = now()
WHERE "key" LIKE 'content:%' AND "value"::text LIKE '%"title": "اپلیکیشن هوش سازمانی"%';
