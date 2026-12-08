-- Owner, 1405/09/17: the about page opens light — the title, a bar chart of
-- the road, and the desk portrait from the homepage hero instead of the
-- studio one. The default changed in lib/cms/registry.ts; this carries the
-- photo into copy already saved from the admin, only where it is still the
-- old shipped picture. Running it again changes nothing.

UPDATE "settings"
SET "value" = jsonb_set("value", '{portrait}',
      jsonb_build_object('src', '/site-images/home-hero-portrait.webp', 'alt', 'ابراهیم زرفشان پشت میز کارش', 'width', 1100, 'height', 1465)),
    "updated_at" = now()
WHERE "key" = 'content:about.band'
  AND "value"->'portrait'->>'src' = '/photos/portrait-studio.jpg';
