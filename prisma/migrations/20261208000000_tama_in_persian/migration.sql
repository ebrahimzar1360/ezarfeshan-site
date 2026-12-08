-- The product is named in Persian everywhere on the site; only TAMA's project
-- title was in Latin capitals (owner, 1405/09/17: «تاما رو به فارسی بنویسیم،
-- همش فارسی، این یکی فقط انگلیسی نوشته»). The code default is corrected in
-- lib/cms/registry.ts; this corrects the copy already saved from the admin,
-- which the default does not reach.
--
-- Only CMS rows (content:*) carrying the exact title prefix are touched; rows
-- without it are left as they are, and running it again changes nothing.

UPDATE "settings"
SET "value" = replace("value"::text, 'TAMA | ', 'تاما | ')::jsonb,
    "updated_at" = now()
WHERE "key" LIKE 'content:%' AND "value"::text LIKE '%TAMA | %';
