/**
 * The owner's image pack (public/site-images/, 1405/07/27): generated,
 * illustrative photographs, all 16:9 WebP, with the alt text the pack ships.
 * The homepage hero is the exception: a real portrait (see homeHero).
 * None of the others shows the owner's face and none is a screenshot of a real
 * product — project pictures are marked «تصویر مفهومی» where they appear.
 *
 * Where each one goes is decided here, so a page only asks for its slot:
 *   pages     the homepage hero and the inner-page mastheads
 *   topics    the topic pages' mastheads
 *   projects  stands in for a project with no picture of its own in the CMS;
 *             a screenshot uploaded in the admin always wins
 *
 * Not used, on purpose: budget-planning and gam-journey-optional. بودجه‌یار
 * and گام keep their approved designs, and a second picture on the same card
 * would only compete with them.
 */
export type SitePhoto = {
  readonly src: string
  readonly alt: string
  readonly width: number
  readonly height: number
}

const photo = (name: string, alt: string, width: number, height: number): SitePhoto => ({
  src: `/site-images/${name}.webp`,
  alt,
  width,
  height,
})

export const PHOTOS = {
  // the one real photograph here: the owner at his desk, graded by
  // tools/photos/grade-hero.mjs from brand-source/photos/IMG_0242.jpeg
  homeHero: photo('home-hero-portrait', 'ابراهیم زرفشان پشت میز کارش', 1100, 1465),
  aboutWorkplace: photo('about-workplace', 'فضای مدیریت واقعی در کنار تعمیرگاه و خدمات خودرویی', 1536, 864),
  systems: photo('systems-four-layers', 'شبکه‌ای فیزیکی از اجزای فرایند و داده، متصل به یکدیگر', 1536, 864),
  performance: photo('performance-evaluation', 'کار با نمودارهای عملکرد و شاخص‌های مدیریتی روی لپ‌تاپ', 510, 287),
  tama: photo('tama-auto-service', 'خدمات فنی خودرو و مدیریت ظرفیت تعمیرگاه', 638, 359),
  intelligence: photo('organizational-intelligence', 'هوش و یادگیری سازمانی با استعاره کتاب و ایده‌های متصل', 508, 286),
  articles: photo('articles-learning', 'کتاب‌ها و نور ایده‌ها در فضای مطالعه حرفه‌ای', 509, 286),
  contact: photo('contact-connect', 'ابزار ارتباط و شبکه‌سازی در فضایی واقعی و انتزاعی', 509, 286),
  leadership: photo('leadership-strategy', 'دست مدیر بر مهره شطرنج و مفهوم تصمیم راهبردی', 551, 310),
  growth: photo('growth-journey', 'پله‌های پیوسته در مسیر پیشرفت شغلی', 504, 284),
  newsletter: photo('newsletter-focus', 'فضای آرام کاری و لامپ روشن نماد ایده', 551, 310),
  // the pillars' pictures (1405/09): the owner's own 3D renders, transparent
  // background, from brand-source/pillars/, trimmed and resized
  pillarProcesses: photo('pillar-processes', 'چرخ‌دنده‌های فلزی زیر ذره‌بین، نماد تحلیل فرایند', 949, 1000),
  pillarSystems: photo('pillar-systems', 'پایگاه داده با سپر و تیک، نماد سیستم مطمئن', 901, 902),
  pillarAi: photo('pillar-ai', 'ربات با نشان AI و نمادهای داده، نماد هوش مصنوعی کاربردی', 731, 1000),
  // the /services panels (1405/09): the owner's renders, the threads photo and
  // the TAMA app on one studio ground, by tools/photos/service-panels.mjs —
  // square, the subject in the middle strip, the lower part dark for the copy
  serviceDiagnosis: photo('service-diagnosis-v1', 'گرهی در طنابی قرمز، درون حلقه‌ای طلایی؛ پس از گره، طناب سیمی طلایی و صاف می‌شود', 1600, 1600),
  serviceTama: photo('service-tama-v1', 'طنابی قرمز که از پنج حلقهٔ طلایی می‌گذرد و در هر حلقه طلایی‌تر می‌شود', 1600, 1600),
  serviceSystems: photo('service-systems-v1', 'نخ‌های درهم که به خط‌های طلایی منظم تبدیل می‌شوند', 1600, 1600),
  serviceAi: photo('service-ai-v1', 'نورونی از نخ: رشته‌های قرمز به گلوله‌ای از سیم طلایی می‌رسند و یک سیم طلایی از آن بیرون می‌رود', 1600, 1600),
} as const

/** inner pages that carry a picture in their masthead or body */
export const PAGE_PHOTOS = {
  home: PHOTOS.homeHero,
  about: PHOTOS.aboutWorkplace,
  projects: PHOTOS.systems,
  articles: PHOTOS.articles,
  contact: PHOTOS.contact,
  newsletter: PHOTOS.newsletter,
} as const

const TOPIC_PHOTOS: Record<string, SitePhoto> = {
  'system-building': PHOTOS.systems,
  team: PHOTOS.leadership,
  'personal-growth': PHOTOS.growth,
  ai: PHOTOS.intelligence,
}

const PROJECT_PHOTOS: Record<string, SitePhoto> = {
  'performance-evaluation': PHOTOS.performance,
  tama: PHOTOS.tama,
  'organizational-intelligence': PHOTOS.intelligence,
}

/** the picture of each pillar kind in "از شفافیت تا هوشمندی" (home.pillars) */
export const PILLAR_PHOTOS = {
  processes: PHOTOS.pillarProcesses,
  systems: PHOTOS.pillarSystems,
  ai: PHOTOS.pillarAi,
} as const

/**
 * The /services panel picture of each shipped service. The CMS field
 * (services.items → image) ships these same files and wins when set; this
 * map only covers copy saved before the field existed or emptied by hand.
 */
const SERVICE_PHOTOS: Record<string, SitePhoto> = {
  'dealership-diagnosis': PHOTOS.serviceDiagnosis,
  tama: PHOTOS.serviceTama,
  'systems-dashboard': PHOTOS.serviceSystems,
  'ai-workshop': PHOTOS.serviceAi,
}

/** the panel picture for a service whose CMS item has none */
export function servicePhoto(slug: string): SitePhoto | null {
  return SERVICE_PHOTOS[slug] ?? null
}

/** the masthead picture of a topic page, if its topic has one */
export function topicPhoto(slug: string): SitePhoto | null {
  return TOPIC_PHOTOS[slug] ?? null
}

/** the illustrative picture for a project the CMS gives no image */
export function projectPhoto(slug: string): SitePhoto | null {
  return PROJECT_PHOTOS[slug] ?? null
}
