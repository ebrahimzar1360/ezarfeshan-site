import type { Field, ImageValue, LinkValue, Option } from './fields'

/**
 * Every piece of site copy an editor can change, grouped by the page it lives on.
 *
 * Each section names its fields and carries the text the site shipped with as
 * its default. Nothing in the database means "use the default", so a fresh
 * install, a CI build against an empty database, and a section nobody has
 * touched all render exactly the copy below.
 *
 * Copy written here is the owner's (brief of 1405/07/24, bio of 1405/05/30) —
 * moved, not rewritten. Durations stay computed: `{{years:1380}}` in copy, and
 * `startYear` numbers in metric lists.
 */

const ICONS: readonly Option[] = [
  { value: 'mail', label: 'ایمیل' },
  { value: 'linkedin', label: 'لینکدین' },
  { value: 'whatsapp', label: 'واتس‌اپ' },
  { value: 'instagram', label: 'اینستاگرام' },
  { value: 'chat', label: 'گفت‌وگو' },
  { value: 'send', label: 'ارسال' },
  { value: 'external', label: 'پیوند بیرونی' },
  { value: 'car', label: 'خودرو' },
  { value: 'user', label: 'آدم' },
  { value: 'box', label: 'جعبه' },
  { value: 'check', label: 'تیک' },
  { value: 'search', label: 'جست‌وجو' },
]

export type IconValue =
  | 'mail'
  | 'linkedin'
  | 'whatsapp'
  | 'instagram'
  | 'chat'
  | 'send'
  | 'external'
  | 'car'
  | 'user'
  | 'box'
  | 'check'
  | 'search'

const SEO_FIELDS: readonly Field[] = [
  { type: 'text', name: 'title', label: 'عنوان صفحه (تگ title)', max: 70, hint: 'بهتر است زیر ۶۰ کاراکتر بماند.' },
  {
    type: 'textarea',
    name: 'description',
    label: 'توضیح متا',
    max: 200,
    rows: 3,
    hint: 'در نتایج گوگل زیر عنوان دیده می‌شود؛ ۱۲۰ تا ۱۶۰ کاراکتر.',
  },
  { type: 'image', name: 'ogImage', label: 'تصویر اشتراک‌گذاری (Open Graph)', hint: '۱۲۰۰×۶۳۰. خالی بماند تا تصویر خودکار ساخته شود.' },
]

const CTA_FIELDS: readonly Field[] = [
  { type: 'text', name: 'title', label: 'عنوان', required: true, max: 200 },
  { type: 'textarea', name: 'text', label: 'متن', rows: 3, max: 500 },
  { type: 'link', name: 'primary', label: 'دکمهٔ اصلی' },
  { type: 'link', name: 'secondary', label: 'دکمهٔ دوم', optional: true },
]

const INLINE_HINT = '*عبارت* برای رنگ تأکید، **عبارت** برای پررنگ، [متن](/مسیر) برای پیوند، {{years:1380}} برای سال‌های گذشته از یک سال.'

const img = (src: string, alt: string, width: number, height: number): ImageValue => ({ src, alt, width, height })
const link = (label: string, href: string): LinkValue => ({ label, href })
const noLink: LinkValue = { label: '', href: '' }
const noImage: ImageValue = { src: '', alt: '' }

function section<D extends Record<string, unknown>>(s: {
  key: string
  group: GroupKey
  label: string
  description?: string
  fields: readonly Field[]
  defaults: D
}) {
  return s
}

export const GROUPS = {
  global: { label: 'هویت و تماس', description: 'نام، معرفی کوتاه و راه‌های ارتباط — در همه‌جای سایت.' },
  header: { label: 'هدر و منو', description: 'پیوندهای منوی اصلی و دکمهٔ بالای صفحه.' },
  footer: { label: 'فوتر', description: 'پیوندهای پایین صفحه و خط کپی‌رایت.' },
  home: { label: 'صفحهٔ اصلی', description: 'همهٔ بخش‌های صفحهٔ خانه، به ترتیب.' },
  about: { label: 'درباره من', description: 'سرصفحه، مسیر حرفه‌ای، نقش‌ها و مثال میدانی.' },
  projects: { label: 'پروژه‌ها', description: 'فهرست پروژه‌ها و متن‌های صفحه.' },
  services: { label: 'خدمات', description: 'چهار خدمت، سرصفحه و فرم ثبت درخواست.' },
  contact: { label: 'تماس', description: 'سرصفحه، برچسب‌های فرم و پیام‌ها.' },
  articles: { label: 'یادداشت‌ها', description: 'سرصفحه و حالت خالی فهرست مقاله‌ها.' },
  misc: { label: 'سایر', description: 'صفحهٔ ۴۰۴ و جعبهٔ نویسنده.' },
} as const

export type GroupKey = keyof typeof GROUPS

export const SECTIONS = {
  // ---------------------------------------------------------------- global
  'site.identity': section({
    key: 'site.identity',
    group: 'global',
    label: 'هویت سایت',
    description: 'در لوگو، عنوان مرورگر، نتایج گوگل، داده‌های ساختاریافته و چت‌بات استفاده می‌شود.',
    fields: [
      { type: 'text', name: 'name', label: 'نام', required: true, max: 80 },
      { type: 'text', name: 'nameLatin', label: 'نام لاتین', required: true, ltr: true, max: 80 },
      { type: 'text', name: 'role', label: 'عنوان حرفه‌ای', required: true, max: 120 },
      { type: 'text', name: 'tagline', label: 'شعار', max: 120 },
      { type: 'text', name: 'positioning', label: 'جملهٔ جایگاه', max: 200 },
      { type: 'textarea', name: 'description', label: 'معرفی کوتاه', max: 300, rows: 3, hint: 'توضیح پیش‌فرض متا برای صفحه‌هایی که توضیح خودشان را ندارند.' },
      { type: 'text', name: 'logoSubline', label: 'خط دوم لوگو', ltr: true, max: 60 },
      { type: 'image', name: 'portrait', label: 'عکس نویسنده (مربع)', hint: 'کنار مقاله‌ها و در جعبهٔ نویسنده.' },
      { type: 'image', name: 'ogImage', label: 'تصویر پیش‌فرض اشتراک‌گذاری', hint: 'خالی بماند تا تصویر خودکار ساخته شود.' },
    ],
    defaults: {
      name: 'ابراهیم زرفشان',
      nameLatin: 'Ebrahim Zarfeshan',
      role: 'مشاور مدیریت کسب‌وکار و هوش مصنوعی',
      tagline: 'سیستم بساز، آزاد باش',
      positioning: 'مشاوری که هم از میدان آمده، هم از آینده',
      description:
        'کمک به مدیران برای رها شدن از درگیری‌های روزمرهٔ اجرایی، از طریق سیستم‌سازی و هوش مصنوعی.',
      logoSubline: 'Management × AI',
      portrait: img('/photos/portrait-square.jpg', 'ابراهیم زرفشان', 600, 600),
      ogImage: noImage,
    },
  }),
  'site.channels': section({
    key: 'site.channels',
    group: 'global',
    label: 'راه‌های ارتباط',
    description: 'در صفحهٔ تماس، آیکون‌های فوتر، داده‌های ساختاریافته و پاسخ‌های چت‌بات.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'کانال‌ها',
        itemLabel: 'کانال',
        max: 8,
        fields: [
          { type: 'select', name: 'icon', label: 'آیکون', options: ICONS },
          { type: 'text', name: 'label', label: 'نام', required: true, max: 40 },
          { type: 'text', name: 'value', label: 'مقدار نمایشی', required: true, max: 120, hint: 'آنچه روی صفحه نوشته می‌شود.' },
          { type: 'text', name: 'short', label: 'متن کوتاه در صفحهٔ تماس', max: 40, hint: 'به‌جای مقدار نمایشی، وقتی مقدار بلند است (مثل نشانی لینکدین). خالی: همان مقدار.' },
          { type: 'url', name: 'href', label: 'نشانی', required: true },
          { type: 'boolean', name: 'latin', label: 'مقدار لاتین است (چپ‌به‌راست)' },
          { type: 'boolean', name: 'inFooter', label: 'در فوتر هم نشان بده' },
        ],
      },
    ],
    defaults: {
      items: [
        { icon: 'mail', label: 'ایمیل', value: 'ebrahimzarfeshan@gmail.com', short: '', href: 'mailto:ebrahimzarfeshan@gmail.com', latin: true, inFooter: true },
        {
          icon: 'linkedin',
          label: 'لینکدین',
          value: 'www.linkedin.com/in/ebrahim-zarfeshan-6bb688423',
          short: 'صفحهٔ لینکدین',
          href: 'https://www.linkedin.com/in/ebrahim-zarfeshan-6bb688423',
          latin: true,
          inFooter: true,
        },
        { icon: 'whatsapp', label: 'واتس‌اپ', value: '۰۹۱۷۱۸۱۴۷۷۳', short: '', href: 'https://wa.me/989171814773', latin: false, inFooter: true },
        { icon: 'instagram', label: 'اینستاگرام', value: 'mindfullmanager1', short: '', href: 'https://instagram.com/mindfullmanager1', latin: true, inFooter: true },
      ],
    },
  }),

  // ---------------------------------------------------------------- header
  'nav.main': section({
    key: 'nav.main',
    group: 'header',
    label: 'منوی اصلی',
    description: 'در هدر، منوی موبایل، فوتر و صفحهٔ ۴۰۴.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'پیوندها',
        itemLabel: 'پیوند',
        max: 8,
        fields: [
          { type: 'text', name: 'label', label: 'متن', required: true, max: 40 },
          { type: 'url', name: 'href', label: 'مقصد', required: true },
        ],
      },
      { type: 'link', name: 'cta', label: 'دکمهٔ هدر', optional: true },
      { type: 'text', name: 'mobileTitle', label: 'عنوان منوی موبایل', max: 40 },
    ],
    defaults: {
      items: [
        { label: 'خانه', href: '/' },
        { label: 'درباره من', href: '/about' },
        { label: 'خدمات', href: '/services' },
        { label: 'پروژه‌ها', href: '/projects' },
        { label: 'یادداشت‌ها', href: '/articles' },
        { label: 'تماس', href: '/contact' },
      ],
      cta: link('شروع گفت‌وگو', '/contact'),
      mobileTitle: 'بخش‌ها',
    },
  }),

  // ---------------------------------------------------------------- footer
  'nav.footer': section({
    key: 'nav.footer',
    group: 'footer',
    label: 'فوتر',
    fields: [
      { type: 'boolean', name: 'showMainNav', label: 'منوی اصلی در فوتر هم بیاید' },
      {
        type: 'list',
        name: 'legal',
        label: 'پیوندهای پایین',
        itemLabel: 'پیوند',
        max: 6,
        fields: [
          { type: 'text', name: 'label', label: 'متن', required: true, max: 40 },
          { type: 'url', name: 'href', label: 'مقصد', required: true },
        ],
      },
      { type: 'text', name: 'copyright', label: 'خط کپی‌رایت', max: 160, hint: '{{year}} سال جاری را می‌نویسد.' },
    ],
    defaults: {
      showMainNav: true,
      legal: [
        { label: 'حریم خصوصی', href: '/privacy' },
        { label: 'شرایط استفاده', href: '/terms' },
      ],
      copyright: '© {{year}} ابراهیم زرفشان. تمام حقوق محفوظ است.',
    },
  }),

  // ---------------------------------------------------------------- home
  'home.seo': section({
    key: 'home.seo',
    group: 'home',
    label: 'سئوی صفحهٔ اصلی',
    fields: SEO_FIELDS,
    defaults: { title: '', description: '', ogImage: noImage },
  }),
  'home.hero': section({
    key: 'home.hero',
    group: 'home',
    label: 'هیرو',
    description: 'تیتر اصلی، جملهٔ زیر آن و دکمه، روی تصویر تمام‌عرض. خود تصویر ثابت است.',
    fields: [
      { type: 'text', name: 'line1', label: 'خط اول تیتر', required: true, max: 80 },
      { type: 'text', name: 'line2', label: 'خط دوم تیتر', max: 80, hint: 'عبارت بین دو ستاره (*…*) طلایی و خط‌دار می‌شود.' },
      { type: 'textarea', name: 'lead', label: 'جملهٔ زیر تیتر', max: 300, rows: 2 },
      { type: 'link', name: 'button', label: 'دکمه', optional: true },
    ],
    defaults: {
      line1: 'مدیریت واقعی،',
      line2: 'با *سیستم‌های هوشمند*',
      lead: 'تجربه کسب‌وکار، سیستم‌سازی و هوش مصنوعی در یک مسیر',
      button: link('مسیر کاری من', '/about'),
    },
  }),
  'home.pillars': section({
    key: 'home.pillars',
    group: 'home',
    label: 'از شفافیت تا هوشمندی',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان بخش', required: true, max: 120 },
      {
        type: 'list',
        name: 'cards',
        label: 'کارت‌ها',
        itemLabel: 'کارت',
        max: 6,
        fields: [
          {
            type: 'select',
            name: 'kind',
            label: 'تصویر',
            options: [
              { value: 'processes', label: 'فرایند (چرخ‌دنده و ذره‌بین)' },
              { value: 'systems', label: 'سیستم (پایگاه داده و سپر)' },
              { value: 'ai', label: 'هوش مصنوعی (ربات AI)' },
            ],
          },
          { type: 'text', name: 'title', label: 'عنوان', required: true, max: 60 },
          { type: 'text', name: 'tag', label: 'برچسب', max: 30 },
          { type: 'textarea', name: 'text', label: 'توضیح', max: 200, rows: 2 },
        ],
      },
    ],
    defaults: {
      title: 'از شفافیت تا هوشمندی',
      cards: [
        { kind: 'processes', title: 'فرایندها', tag: 'شفاف', text: 'تحلیل و بهینه‌سازی فرایندهای کسب‌وکار' },
        { kind: 'systems', title: 'سیستم‌ها', tag: 'منظم', text: 'طراحی و پیاده‌سازی سیستم‌های کارآمد' },
        { kind: 'ai', title: 'هوش مصنوعی', tag: 'هوشمند', text: 'استفاده کاربردی از هوش مصنوعی در کسب‌وکار واقعی' },
      ],
    },
  }),
  'home.experience': section({
    key: 'home.experience',
    group: 'home',
    label: 'نوار تجربه',
    description: 'یک نوار باریک زیر خدمات: عکس کوچک، یک جمله و یک لینک.',
    fields: [
      { type: 'text', name: 'line', label: 'جمله', required: true, max: 160, hint: INLINE_HINT },
      { type: 'link', name: 'button', label: 'لینک', optional: true },
      { type: 'image', name: 'image', label: 'عکس' },
    ],
    defaults: {
      line: '{{years:1380}} سال تجربه در صنعت خودرو؛ مشاوری که هم از *میدان* آمده، هم از *آینده*.',
      button: link('درباره من', '/about'),
      image: img('/photos/portrait-square.jpg', 'ابراهیم زرفشان', 620, 620),
    },
  }),
  'home.projects': section({
    key: 'home.projects',
    group: 'home',
    label: 'پیش‌نمایش پروژه‌ها',
    description: 'پروژه‌ها خودشان در بخش «پروژه‌ها» ویرایش می‌شوند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
      { type: 'text', name: 'kicker', label: 'برچسب بالای عنوان', max: 60 },
      { type: 'link', name: 'button', label: 'دکمه', optional: true },
      { type: 'number', name: 'count', label: 'تعداد پروژه‌های نمایش‌داده‌شده', min: 0, max: 9 },
      { type: 'text', name: 'progressLabel', label: 'برچسب نوار پیشرفت (گوشی)', max: 30 },
      { type: 'text', name: 'detailsLabel', label: 'پیوند جزئیات هر پروژه', max: 40, hint: 'به پیوند خود پروژه می‌رود، یا به همان پروژه در صفحهٔ پروژه‌ها.' },
      { type: 'text', name: 'prevLabel', label: 'دکمهٔ پروژهٔ قبلی (گوشی)', required: true, max: 30 },
      { type: 'text', name: 'nextLabel', label: 'دکمهٔ پروژهٔ بعدی (گوشی)', required: true, max: 30 },
    ],
    defaults: {
      title: 'پروژه‌های در حال توسعه',
      kicker: 'نقشهٔ ساخت',
      button: link('همهٔ پروژه‌ها', '/projects'),
      count: 5,
      progressLabel: 'پیشرفت',
      detailsLabel: 'جزئیات پروژه',
      prevLabel: 'پروژهٔ قبلی',
      nextLabel: 'پروژهٔ بعدی',
    },
  }),
  'home.services': section({
    key: 'home.services',
    group: 'home',
    label: 'معرفی خدمات',
    description: 'بخش کوتاه خدمات در صفحهٔ اول. خود خدمات در بخش «خدمات» ویرایش می‌شوند؛ دکمهٔ هر کارت فرم همان خدمت را باز می‌کند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120, hint: INLINE_HINT },
      { type: 'textarea', name: 'text', label: 'متن کوتاه', max: 300, rows: 2 },
      { type: 'link', name: 'button', label: 'دکمهٔ همهٔ خدمات', optional: true },
      { type: 'text', name: 'closeLabel', label: 'دکمهٔ بستن کارت', required: true, max: 20 },
      { type: 'text', name: 'aiLabel', label: 'راهنمای تراشهٔ AI (باز کردن دستیار)', required: true, max: 60 },
      { type: 'boolean', name: 'hidden', label: 'این بخش پنهان باشد' },
    ],
    defaults: {
      title: 'خدمات',
      text: 'چهار مسیر، همه از یک نقطه شروع می‌شوند؛ ترتیبی در کار نیست.',
      button: link('همهٔ خدمات', '/services'),
      closeLabel: 'بستن',
      aiLabel: 'از دستیار هوشمند بپرسید',
      hidden: false,
    },
  }),
  'home.articles': section({
    key: 'home.articles',
    group: 'home',
    label: 'پیش‌نمایش یادداشت‌ها',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
      { type: 'textarea', name: 'lead', label: 'توضیح', max: 300, rows: 2 },
      { type: 'link', name: 'button', label: 'دکمه', optional: true },
      { type: 'text', name: 'moreLabel', label: 'دکمهٔ «بیشتر» (گوشی)', max: 40, hint: 'زیر یادداشت شاخص در گوشی؛ به همان نشانی دکمهٔ بالا می‌رود.' },
      { type: 'number', name: 'count', label: 'تعداد یادداشت‌ها', min: 0, max: 9, hint: 'اولی بزرگ نشان داده می‌شود و بقیه در فهرست کنارش؛ ۵ پیشنهاد می‌شود.' },
      { type: 'text', name: 'emptyTitle', label: 'عنوان حالت خالی', max: 120 },
      { type: 'textarea', name: 'emptyText', label: 'متن حالت خالی', max: 300, rows: 2 },
    ],
    defaults: {
      title: 'یادداشت‌ها و تجربه‌ها',
      lead: 'مرور ایده‌ها، تجربه‌های مدیریتی و استفاده کاربردی از هوش مصنوعی در کسب‌وکارها',
      button: link('همهٔ یادداشت‌ها', '/articles'),
      moreLabel: 'یادداشت‌های بیشتر',
      count: 5,
      emptyTitle: 'اولین یادداشت‌ها به‌زودی منتشر می‌شوند',
      emptyText: 'تا آن زمان می‌توانید از مسیر کاری من و پروژه‌های در حال توسعه دیدن کنید.',
    },
  }),
  'home.metrics': section({
    key: 'home.metrics',
    group: 'home',
    label: 'سه عدد',
    description: 'هر عدد از سال شروع حساب می‌شود و هر نوروز خودش به‌روز می‌شود.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'عددها',
        itemLabel: 'عدد',
        max: 4,
        fields: [
          { type: 'select', name: 'icon', label: 'آیکون', options: ICONS },
          { type: 'number', name: 'startYear', label: 'سال شروع (شمسی)', min: 1300, max: 1500 },
          { type: 'text', name: 'label', label: 'برچسب', required: true, max: 80 },
        ],
      },
    ],
    defaults: {
      items: [
        { icon: 'car', startYear: 1380, label: 'در صنعت خودرو' },
        { icon: 'user', startYear: 1390, label: 'مدیریت نمایندگی' },
        { icon: 'box', startYear: 1391, label: 'در قطعات یدکی خودرو' },
      ],
    },
  }),
  'home.cta': section({
    key: 'home.cta',
    group: 'home',
    label: 'دعوت پایانی',
    fields: CTA_FIELDS,
    defaults: {
      title: 'بیایید دربارهٔ کسب‌وکارتان حرف بزنیم',
      text: 'اگر کسب‌وکارتان به نظم بیشتر، سیستم بهتر یا استفادهٔ کاربردی از هوش مصنوعی نیاز دارد، اولین گفت‌وگو هزینه‌ای ندارد.',
      primary: link('شروع گفت‌وگو', '/contact'),
      secondary: link('خدمات را ببینید', '/services'),
    },
  }),

  // ---------------------------------------------------------------- about
  'about.seo': section({
    key: 'about.seo',
    group: 'about',
    label: 'سئوی درباره من',
    fields: SEO_FIELDS,
    defaults: { title: 'درباره من', description: '', ogImage: noImage },
  }),
  'about.band': section({
    key: 'about.band',
    group: 'about',
    label: 'سرصفحه',
    description: 'صفحهٔ درباره من یک صفحه است، بی‌اسکرول: تیتر روی عکس می‌نشیند (شعار کوتاه). نمودار از ایستگاه‌های «مسیر حرفه‌ای» ساخته می‌شود؛ هر نوار از سال شروع تا امروز.',
    fields: [
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 160, hint: INLINE_HINT },
      { type: 'image', name: 'portrait', label: 'عکس' },
      { type: 'text', name: 'badgeLabel', label: 'برچسب کنار عدد روی عکس', max: 40 },
      { type: 'text', name: 'chartLabel', label: 'برچسب کادر نمودار', max: 40 },
      { type: 'text', name: 'chartTitle', label: 'تیتر کادر نمودار', max: 80 },
      { type: 'text', name: 'chartNote', label: 'یادداشت نمودار (برای صفحه‌خوان)', max: 120 },
    ],
    defaults: {
      title: 'مشاوری که هم از *میدان* آمده، هم از *آینده*',
      portrait: img('/site-images/home-hero-portrait.webp', 'ابراهیم زرفشان پشت میز کارش', 1100, 1465),
      badgeLabel: 'سال تجربه',
      chartLabel: 'مسیر کاری',
      chartTitle: 'پنج کار، هم‌زمان',
      chartNote: 'هر نوار: از سال شروع آن کار تا امروز',
    },
  }),
  'about.figures': section({
    key: 'about.figures',
    group: 'about',
    label: 'سه عدد',
    description: 'فعلاً روی صفحه نیست: درباره من یک صفحهٔ بی‌اسکرول است و این بخش در آن جا نشد.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'عددها',
        itemLabel: 'عدد',
        max: 4,
        fields: [
          { type: 'select', name: 'icon', label: 'آیکون', options: ICONS },
          { type: 'number', name: 'startYear', label: 'سال شروع (شمسی)', min: 1300, max: 1500 },
          { type: 'text', name: 'label', label: 'برچسب', required: true, max: 80 },
        ],
      },
    ],
    defaults: {
      items: [
        { icon: 'car', startYear: 1380, label: 'در صنعت خودرو' },
        { icon: 'user', startYear: 1390, label: 'مدیریت نمایندگی' },
        { icon: 'box', startYear: 1391, label: 'فعالیت در قطعات یدکی خودرو' },
      ],
    },
  }),
  'about.turning': section({
    key: 'about.turning',
    group: 'about',
    label: 'نقطهٔ عطف',
    description: 'روی صفحه: برچسب، خط کوتاه با کلمهٔ خط‌خورده، جملهٔ پررنگ و تصویر. تیتر و دو بند را چت‌بات می‌خواند.',
    fields: [
      { type: 'text', name: 'badge', label: 'برچسب', max: 40 },
      { type: 'textarea', name: 'title', label: 'تیتر', required: true, max: 240, rows: 2 },
      { type: 'textarea', name: 'before', label: 'بند اول', max: 800, rows: 3 },
      { type: 'text', name: 'emphasis', label: 'جملهٔ پررنگ', max: 120 },
      { type: 'text', name: 'lead', label: 'خط کوتاه روی صفحه', max: 80, hint: 'پیش از کلمهٔ خط‌خورده می‌آید.' },
      { type: 'text', name: 'struck', label: 'کلمهٔ خط‌خورده', max: 30 },
      { type: 'image', name: 'image', label: 'تصویر' },
      { type: 'textarea', name: 'after', label: 'بند پایانی', max: 800, rows: 3 },
    ],
    defaults: {
      badge: 'نقطه عطف',
      title: 'وقتی یک مشکل با آدم‌های مختلف تکرار می‌شود، دیگر فقط مشکل آدم‌ها نیست.',
      before:
        'سال‌ها فکر می‌کردم بسیاری از مشکلات با نیروی بهتر حل می‌شوند. اما وقتی همان مسئله در بخش‌های مختلف و با افراد مختلف تکرار شد، فهمیدم:',
      emphasis: 'مشکل از سیستم است.',
      lead: 'سال‌ها فکر می‌کردم مشکل از',
      struck: 'آدم‌هاست',
      image: img('/site-images/about-turn-threads.webp', '', 1400, 788),
      after: 'از همان‌جا مسیر من از مدیریت روزمره به سمت سیستم‌سازی و بعد استفاده کاربردی از هوش مصنوعی تغییر کرد.',
    },
  }),
  'about.path': section({
    key: 'about.path',
    group: 'about',
    label: 'مسیر حرفه‌ای',
    description: 'چت‌بات سایت هم همین مسیر را می‌خواند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان بخش', required: true, max: 120 },
      {
        type: 'list',
        name: 'milestones',
        label: 'ایستگاه‌ها',
        itemLabel: 'ایستگاه',
        max: 12,
        fields: [
          { type: 'number', name: 'year', label: 'سال (شمسی)', min: 1300, max: 1500 },
          { type: 'boolean', name: 'yearPending', label: 'سال شروع هنوز معلوم نیست', hint: 'روشن: ردیف بی‌عدد و بی‌نوار نشان داده می‌شود تا سال را وارد کنید.' },
          { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
          { type: 'textarea', name: 'body', label: 'توضیح', max: 300, rows: 2 },
        ],
      },
      { type: 'text', name: 'todayTitle', label: 'عنوان ایستگاه آخر', max: 40 },
      { type: 'textarea', name: 'todayBody', label: 'متن ایستگاه آخر', max: 300, rows: 2 },
    ],
    defaults: {
      title: 'مسیر حرفه‌ای من',
      milestones: [
        { year: 1380, yearPending: false, title: 'ورود به صنعت خودرو', body: 'شروع فعالیت در فروش خودرو و قطعات یدکی خودرو' },
        { year: 1390, yearPending: false, title: 'مدیریت نمایندگی سایپا', body: 'مسئولیت کامل فروش، خدمات، تیم و عملیات نمایندگی' },
        { year: 1391, yearPending: false, title: 'پخش قطعات یدکی خودرو', body: 'ورود جدی‌تر به زنجیره تأمین، انبار و شبکه توزیع' },
        { year: 1397, yearPending: false, title: 'تأسیس باشگاه ورزشی', body: 'تجربه ساخت و مدیریت یک مجموعه در حوزه‌ای متفاوت' },
        { year: 1404, yearPending: false, title: 'ریاست هیئت شطرنج لارستان', body: 'مسئولیت هیئت شطرنج شهرستان لارستان' },
      ],
      todayTitle: 'امروز',
      todayBody: 'ترکیب تجربه مدیریتی، سیستم‌سازی و هوش مصنوعی',
    },
  }),
  'about.roles': section({
    key: 'about.roles',
    group: 'about',
    label: 'نقش‌های فعلی',
    description: 'روی صفحه نیست (نمودار همین‌ها را نشان می‌دهد)؛ چت‌بات و داده‌های گوگل آن را می‌خوانند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان بخش', required: true, max: 120 },
      {
        type: 'list',
        name: 'items',
        label: 'نقش‌ها',
        itemLabel: 'نقش',
        max: 12,
        fields: [
          { type: 'text', name: 'title', label: 'نقش', required: true, max: 120 },
          { type: 'text', name: 'detail', label: 'از کی', max: 40 },
        ],
      },
    ],
    defaults: {
      title: 'نقش‌های فعلی من',
      items: [
        { title: 'مدیر نمایندگی سایپا', detail: 'از ۱۳۹۰' },
        { title: 'فروش و پخش قطعات یدکی', detail: 'از ۱۳۹۱' },
        { title: 'رئیس هیئت شطرنج لارستان', detail: 'در حال حاضر' },
        { title: 'مؤسس باشگاه ورزشی', detail: 'از ۱۳۹۷' },
        { title: 'سیستم‌سازی و هوش مصنوعی', detail: 'امروز' },
      ],
    },
  }),
  'about.building': section({
    key: 'about.building',
    group: 'about',
    label: 'امروز می‌سازم',
    description: 'کادر کنار نمودار: صفحه‌های واقعی محصولات یکی‌یکی عوض می‌شوند. عدد، تعداد پروژه‌های نمایش‌داده‌شده است.',
    fields: [
      { type: 'text', name: 'title', label: 'برچسب کادر', max: 40 },
      { type: 'text', name: 'countLabel', label: 'برچسب کنار عدد', max: 40 },
      { type: 'link', name: 'link', label: 'پیوند' },
    ],
    defaults: {
      title: 'امروز می‌سازم',
      countLabel: 'محصول در حال ساخت',
      link: link('پروژه‌ها را ببینید', '/projects'),
    },
  }),
  'about.credentials': section({
    key: 'about.credentials',
    group: 'about',
    label: 'مدارک و دوره‌ها',
    description: 'در کادر «مدرک‌ها» با نشان کوتاه و زیرنویس دیده می‌شود؛ به داده‌های ساختاریافتهٔ گوگل و چت‌بات هم می‌رسد.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان کادر', max: 40 },
      {
        type: 'list',
        name: 'items',
        label: 'مدارک',
        itemLabel: 'مدرک',
        max: 12,
        fields: [
          { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
          { type: 'text', name: 'note', label: 'یادداشت', max: 80, hint: 'مثلاً «در حال گذراندن». مدرک یادداشت‌دار به گوگل اعلام نمی‌شود.' },
          { type: 'text', name: 'mark', label: 'نشان کوتاه', max: 6, hint: 'مثلاً MBA. خالی: عنوان.' },
          { type: 'text', name: 'caption', label: 'زیرنویس روی صفحه', max: 30, hint: 'خالی: یادداشت.' },
        ],
      },
    ],
    defaults: {
      title: 'مدرک‌ها',
      items: [
        { title: 'MBA', note: '', mark: 'MBA', caption: 'مدیریت' },
        { title: 'DBA', note: '', mark: 'DBA', caption: 'دکتری حرفه‌ای' },
        { title: 'دورهٔ تخصصی مارکتینگ', note: '', mark: 'MKT', caption: 'مارکتینگ' },
        { title: 'دورهٔ حرفه‌ای هوش مصنوعی', note: 'در حال گذراندن', mark: 'AI', caption: '' },
      ],
    },
  }),
  'about.learning': section({
    key: 'about.learning',
    group: 'about',
    label: 'یادگیری و توسعه',
    description: 'فعلاً روی صفحه نیست: درباره من یک صفحهٔ بی‌اسکرول است و این بخش در آن جا نشد.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
      { type: 'textarea', name: 'text', label: 'متن', max: 500, rows: 3 },
      {
        type: 'list',
        name: 'keywords',
        label: 'کلیدواژه‌ها',
        itemLabel: 'کلیدواژه',
        max: 12,
        fields: [{ type: 'text', name: 'text', label: 'کلیدواژه', required: true, max: 40 }],
      },
    ],
    defaults: {
      title: 'یادگیری و توسعه',
      text: 'برای من یادگیری زمانی ارزش دارد که بتوان آن را در یک کسب‌وکار واقعی به کار گرفت.',
      keywords: ['مدیریت', 'سیستم‌سازی', 'مذاکره', 'بازاریابی', 'هوش مصنوعی'].map((text) => ({ text })),
    },
  }),
  'about.example': section({
    key: 'about.example',
    group: 'about',
    label: 'مثال میدانی',
    description: 'روی صفحه نیست؛ چت‌بات آن را نقل می‌کند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان', required: true, max: 160 },
      { type: 'text', name: 'problemLabel', label: 'برچسب کارت اول', max: 40 },
      { type: 'textarea', name: 'problem', label: 'مسئله', max: 400, rows: 2 },
      { type: 'text', name: 'actionLabel', label: 'برچسب کارت دوم', max: 40 },
      { type: 'textarea', name: 'action', label: 'کاری که کردیم', max: 400, rows: 2 },
      { type: 'text', name: 'resultLabel', label: 'برچسب کارت سوم', max: 40 },
      { type: 'textarea', name: 'result', label: 'نتیجه', max: 400, rows: 2 },
    ],
    defaults: {
      title: 'وقتی تشویق را با اندازه‌گیری عوض کردیم',
      problemLabel: 'مسئله',
      problem: 'عملکرد خوب تعریف مشخصی نداشت و ارزیابی‌ها سلیقه‌ای بود.',
      actionLabel: 'کاری که کردیم',
      action: 'شاخص‌های عملکرد را مشخص کردیم و ارزیابی را به یک سیستم قابل اندازه‌گیری تبدیل کردیم.',
      resultLabel: 'نتیجه',
      result: 'تصمیم‌گیری شفاف‌تر شد و عملکرد از «حس» به «داده» نزدیک‌تر شد.',
    },
  }),
  'about.cta': section({
    key: 'about.cta',
    group: 'about',
    label: 'دعوت پایانی',
    description: 'فعلاً روی صفحه نیست: درباره من یک صفحهٔ بی‌اسکرول است و این بخش در آن جا نشد.',
    fields: CTA_FIELDS,
    defaults: {
      title: 'برای گفت‌وگو آماده‌ام',
      text: 'اگر کسب‌وکار شما به نظم بیشتر، سیستم بهتر یا استفاده کاربردی‌تر از هوش مصنوعی نیاز دارد، می‌توانیم گفت‌وگو را شروع کنیم.',
      primary: link('شروع گفت‌وگو', '/contact'),
      secondary: link('پروژه‌ها را ببینید', '/projects'),
    },
  }),

  // ---------------------------------------------------------------- projects
  'projects.seo': section({
    key: 'projects.seo',
    group: 'projects',
    label: 'سئوی پروژه‌ها',
    fields: SEO_FIELDS,
    defaults: {
      title: 'پروژه‌ها',
      description: 'راهکارهایی برای مدیریت هوشمندتر کسب‌وکارها — پروژه‌هایی که در حال توسعه‌اند.',
      ogImage: noImage,
    },
  }),
  'projects.band': section({
    key: 'projects.band',
    group: 'projects',
    label: 'سرصفحه',
    description: 'تیتر بالای ویترین پروژه‌ها. متن زیر تیتر فعلاً نشان داده نمی‌شود.',
    fields: [
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 160, hint: INLINE_HINT },
      { type: 'textarea', name: 'lead', label: 'متن زیر تیتر', max: 400, rows: 2 },
    ],
    defaults: { title: '*پروژه‌های در حال توسعه*', lead: 'راهکارهایی برای مدیریت هوشمندتر کسب‌وکارها' },
  }),
  'projects.items': section({
    key: 'projects.items',
    group: 'projects',
    label: 'فهرست پروژه‌ها',
    description: 'ترتیب همین‌جا ترتیب صفحه است. هر پروژه صفحهٔ خودش را دارد (/projects/شناسه)؛ پروژه‌ای که اسکرین‌شات ندارد تصویر همین‌جا را نشان می‌دهد.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'پروژه‌ها',
        itemLabel: 'پروژه',
        max: 24,
        fields: [
          { type: 'text', name: 'slug', label: 'شناسه', required: true, ltr: true, max: 60, hint: 'حروف کوچک لاتین و خط تیره.' },
          { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120 },
          { type: 'textarea', name: 'text', label: 'توضیح', max: 400, rows: 2 },
          { type: 'text', name: 'status', label: 'وضعیت', max: 40 },
          { type: 'text', name: 'tagline', label: 'شعار کوتاه (صفحهٔ پروژه)', max: 60, hint: 'یک جملهٔ کوتاه زیر نام، به رنگ محصول.' },
          { type: 'textarea', name: 'lead', label: 'توضیح صفحهٔ پروژه', max: 260, rows: 3, hint: 'یکی دو جمله؛ صفحه بدون اسکرول است.' },
          { type: 'textarea', name: 'features', label: 'برچسب‌ها', max: 160, rows: 3, hint: 'هر خط یک برچسب کوتاه. فعلاً در صفحه نشان داده نمی‌شود؛ صفحه فقط تصویر و یک جمله دارد.' },
          { type: 'link', name: 'cta', label: 'دکمهٔ صفحهٔ پروژه', optional: true },
          { type: 'image', name: 'image', label: 'تصویر یا اسکرین‌شات' },
          {
            type: 'select',
            name: 'fit',
            label: 'چیدمان تصویر',
            options: [
              { value: 'cover', label: 'پر کردن قاب' },
              { value: 'contain', label: 'کامل در قاب (برای عکس عمودی گوشی)' },
            ],
          },
          {
            type: 'select',
            name: 'mock',
            label: 'طرح جایگزین وقتی تصویر نیست',
            options: [
              { value: 'performance', label: 'داشبورد ارزیابی' },
              { value: 'tama', label: 'نوبت‌دهی' },
              { value: 'intelligence', label: 'هوش سازمانی' },
            ],
          },
          { type: 'link', name: 'link', label: 'پیوند پروژه', optional: true },
          { type: 'boolean', name: 'hidden', label: 'پنهان' },
        ],
      },
      {
        type: 'text',
        name: 'illustrativeNote',
        label: 'برچسب تصویر مفهومی',
        max: 40,
        hint: 'روی تصویر پروژه‌ای که تصویر اختصاصی ندارد و عکس مفهومی نشان می‌دهد؛ تا با اسکرین‌شات واقعی اشتباه نشود.',
      },
    ],
    defaults: {
      illustrativeNote: 'تصویر مفهومی',
      items: [
        {
          slug: 'performance-evaluation',
          title: 'سیستم ارزیابی عملکرد',
          text: 'سیستمی برای ارزیابی شفاف‌تر، بازخورد مؤثرتر و تصمیم‌گیری بهتر برای رشد تیم‌ها',
          status: 'در حال توسعه',
          tagline: 'ارزیابی شفاف، بازخورد روشن',
          lead: 'هر فصل برای هر نفر یک کارنامه با نمرهٔ معیارها و روند سه‌ماهه، و برای مدیر جدول نتایج همهٔ تیم.',
          features: 'کارنامهٔ فصلی\nجدول نتایج\nداشبورد شخصی',
          cta: link('گفت‌وگو دربارهٔ این سیستم', '/contact'),
          image: noImage,
          fit: 'cover',
          mock: 'performance',
          link: noLink,
          hidden: false,
        },
        {
          slug: 'tama',
          title: 'تاما | نوبت‌دهی هوشمند نمایندگی خودرو',
          text: 'مدیریت بهتر مراجعات، ظرفیت و منابع با داشبورد تحلیلی مدیریتی',
          status: 'در حال توسعه',
          tagline: 'نوبت خودرو، بدون معطلی',
          lead: 'پذیرش تا ترخیص خودرو در یک پنل برای نمایندگی، و یک اپ که مشتری در آن هر مرحله را می‌بیند.',
          features: 'پنل نمایندگی\nاپ مشتری\nپیامک خودکار',
          cta: link('درخواست دموی تاما', '/services?service=tama'),
          image: noImage,
          fit: 'cover',
          mock: 'tama',
          link: noLink,
          hidden: false,
        },
        {
          slug: 'organizational-intelligence',
          title: 'میز کار هوشمند',
          text: 'تبدیل داده‌ها و گزارش‌های پراکنده به بینش مدیریتی برای تصمیم‌گیری',
          status: 'در حال توسعه',
          tagline: 'کار تیم، در یک نگاه',
          lead: 'کارها، پروژه‌ها و مهلت‌های سازمان روی یک میز: گانت هر نفر، پیشرفت هر پروژه و تقویم ماه.',
          features: 'گانت کارها\nپروژه‌ها\nتقویم',
          cta: link('گفت‌وگو دربارهٔ میز کار', '/contact'),
          image: noImage,
          fit: 'cover',
          mock: 'intelligence',
          link: noLink,
          hidden: false,
        },
        {
          slug: 'budgetyar',
          title: 'بودجه‌یار | سامانه بودجه‌بندی سالیانه',
          text: 'مدیریت مالی و بودجهٔ نمایندگی‌ها؛ تصمیم‌های بهتر با اطلاعات دقیق‌تر',
          status: 'در حال توسعه',
          tagline: 'بودجه در برابر عملکرد',
          lead: 'بودجهٔ سالانهٔ نمایندگی با نسخه‌ها و سناریوهایش، و هر ماه مقایسهٔ عملکرد با بودجه؛ برای هر انحراف، علت و اقدام.',
          features: 'داشبورد مالی\nسناریوی بودجه\nهشدار انحراف',
          cta: link('گفت‌وگو دربارهٔ بودجه‌یار', '/contact'),
          image: img('/projects/budget-yar.webp', 'صفحهٔ ورود سامانهٔ بودجه‌یار برای نمایندگی خودرو', 1400, 933),
          fit: 'cover',
          mock: 'performance',
          link: noLink,
          hidden: false,
        },
        {
          slug: 'gam',
          title: 'گام | پلنر',
          text: 'پلنر برای هدف‌ها، عادت‌ها و برنامه‌ریزی روزانه؛ هر روز، یک گام نزدیک‌تر',
          status: 'در حال توسعه',
          tagline: 'هر روز، یک گام نزدیک‌تر',
          lead: 'پلنری برای هدف‌ها، عادت‌ها و برنامهٔ روز، با حالت تمرکزی که با هر جلسه یک گیاه می‌کارد.',
          features: 'کارهای امروز\nتقویم\nحالت تمرکز',
          cta: link('گفت‌وگو دربارهٔ گام', '/contact'),
          image: img('/projects/gam.webp', 'صفحهٔ آغاز اپلیکیشن گام روی گوشی', 554, 1100),
          fit: 'contain',
          mock: 'performance',
          link: noLink,
          hidden: false,
        },
      ],
    },
  }),
  'projects.modules': section({
    key: 'projects.modules',
    group: 'projects',
    label: 'بخش‌های هر پروژه',
    description: 'فهرست کنار تصویر پروژه در صفحهٔ اول. هر ردیف یک بخش از یک پروژه است؛ ترتیب ردیف‌ها همان شماره‌هاست.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'بخش‌ها',
        itemLabel: 'بخش',
        max: 60,
        fields: [
          { type: 'text', name: 'slug', label: 'شناسهٔ پروژه', required: true, ltr: true, max: 60, hint: 'همان شناسه در «فهرست پروژه‌ها».' },
          { type: 'text', name: 'label', label: 'نام بخش', required: true, max: 60 },
          { type: 'number', name: 'progress', label: 'درصد پیشرفت', min: 0, max: 100, hint: '۰ یعنی نوار پیشرفت نشان داده نشود.' },
        ],
      },
    ],
    defaults: {
      items: [
        { slug: 'tama', label: 'برنامهٔ جایگاه‌های تعمیر', progress: 0 },
        { slug: 'tama', label: 'شاخص‌های روز', progress: 0 },
        { slug: 'tama', label: 'پروندهٔ هر خودرو', progress: 0 },
        { slug: 'tama', label: 'اپ مشتری و پیامک', progress: 0 },
        { slug: 'budgetyar', label: 'وضعیت مالی در یک نگاه', progress: 0 },
        { slug: 'budgetyar', label: 'شاخص‌های درآمد و هزینه', progress: 0 },
        { slug: 'budgetyar', label: 'بودجه در برابر عملکرد', progress: 0 },
        { slug: 'budgetyar', label: 'هشدار انحراف', progress: 0 },
        { slug: 'performance-evaluation', label: 'کارنامهٔ ارزیابی', progress: 0 },
        { slug: 'performance-evaluation', label: 'جدول نتایج', progress: 0 },
        { slug: 'performance-evaluation', label: 'داشبورد شخصی', progress: 0 },
        { slug: 'organizational-intelligence', label: 'گانت پروژه‌ها', progress: 0 },
        { slug: 'organizational-intelligence', label: 'فهرست پروژه‌ها', progress: 0 },
        { slug: 'organizational-intelligence', label: 'تقویم', progress: 0 },
        { slug: 'gam', label: 'خانه و کارهای روز', progress: 0 },
        { slug: 'gam', label: 'تقویم', progress: 0 },
        { slug: 'gam', label: 'حالت تمرکز', progress: 0 },
      ],
    },
  }),
  'projects.page': section({
    key: 'projects.page',
    group: 'projects',
    label: 'صفحهٔ هر پروژه',
    description: 'متن‌های مشترک صفحهٔ هر پروژه (/projects/…) و کارت‌های فهرست پروژه‌ها. متن خود هر پروژه در «فهرست پروژه‌ها» است.',
    fields: [
      { type: 'text', name: 'crumb', label: 'نام فهرست در مسیر صفحه', max: 40, hint: 'فعلاً نشان داده نمی‌شود.' },
      { type: 'text', name: 'prevLabel', label: 'برچسب پروژهٔ قبلی', max: 20 },
      { type: 'text', name: 'nextLabel', label: 'برچسب پروژهٔ بعدی', max: 20 },
      { type: 'text', name: 'screensLabel', label: 'نام گروه تصویرها (برای صفحه‌خوان)', max: 60 },
      { type: 'text', name: 'openLabel', label: 'متن پیوند کارت‌ها در فهرست', max: 40 },
    ],
    defaults: {
      crumb: 'پروژه‌ها',
      prevLabel: 'قبلی',
      nextLabel: 'بعدی',
      screensLabel: 'صفحه‌های دیگر',
      openLabel: 'دیدن پروژه',
    },
  }),
  'projects.cta': section({
    key: 'projects.cta',
    group: 'projects',
    label: 'دعوت پایانی',
    description: 'فعلاً در صفحهٔ پروژه‌ها نشان داده نمی‌شود؛ صفحه فقط ویترین پروژه‌هاست.',
    fields: CTA_FIELDS,
    defaults: {
      title: 'اگر ایده یا چالشی در کسب‌وکارتان دارید، می‌توانیم با هم بررسی کنیم.',
      text: '',
      primary: link('تماس با من', '/contact'),
      secondary: noLink,
    },
  }),

  // ---------------------------------------------------------------- contact
  // ---------------------------------------------------------------- services
  'services.seo': section({
    key: 'services.seo',
    group: 'services',
    label: 'سئوی خدمات',
    fields: SEO_FIELDS,
    defaults: {
      title: 'خدمات',
      description:
        'عارضه‌یابی نمایندگی خودرو، استقرار تاما، سیستم‌سازی و داشبورد عملکرد، و کارگاه هوش مصنوعی برای مدیران — درخواست را آنلاین ثبت کنید.',
      ogImage: noImage,
    },
  }),
  'services.band': section({
    key: 'services.band',
    group: 'services',
    label: 'سرصفحهٔ خدمات',
    description: 'تیتر بالای پنل‌ها. متن زیر تیتر فعلاً روی صفحه نشان داده نمی‌شود؛ صفحه تصویری است (مالک، ۱۴۰۵/۰۹).',
    fields: [
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 160, hint: INLINE_HINT },
      { type: 'textarea', name: 'lead', label: 'متن زیر تیتر', max: 500, rows: 3, hint: INLINE_HINT },
    ],
    defaults: {
      title: 'از تجربهٔ مدیریتی تا *راهکارهای هوشمند*',
      lead:
        'با {{years:1380}} سال تجربه در صنعت خودرو و {{years:1390}} سال مدیریت نمایندگی سایپا، به مدیران کمک می‌کنم مشکلات واقعی کسب‌وکار خود را شناسایی کنند و با سیستم‌سازی و ابزارهای هوشمند، فرآیندهای کاری را بهبود دهند.',
    },
  }),
  'services.items': section({
    key: 'services.items',
    group: 'services',
    label: 'فهرست خدمات',
    description:
      'ترتیب همین‌جا ترتیب صفحه است. هر خدمت یک پنل تصویری است: بسته، فقط تصویر و عنوان کوتاه؛ باز، مشکل خط‌خورده، یک جمله، سه برچسب و دکمه. مخاطب، مسئله، خروجی‌ها، مدت و قیمت در پنجرهٔ درخواست زیر «جزئیات» می‌آیند. شناسه در نشانی فرم (/services?service=…) و در بررسی سرور به کار می‌رود؛ بعد از انتشار عوضش نکنید.',
    fields: [
      {
        type: 'list',
        name: 'items',
        label: 'خدمات',
        itemLabel: 'خدمت',
        max: 8,
        fields: [
          { type: 'text', name: 'slug', label: 'شناسه', required: true, ltr: true, max: 60, hint: 'حروف کوچک لاتین، رقم و خط تیره.' },
          { type: 'text', name: 'title', label: 'عنوان', required: true, max: 120, hint: 'عنوان کامل: در پنجرهٔ درخواست و در فهرست درخواست‌ها.' },
          { type: 'text', name: 'short', label: 'عنوان کوتاه (روی پنل)', max: 40, hint: 'خالی بماند تا عنوان کامل بیاید.' },
          { type: 'text', name: 'pain', label: 'مشکل در چند کلمه (خط می‌خورد)', max: 70, hint: 'روی پنل باز، بالای عنوان، با خط طلایی.' },
          { type: 'textarea', name: 'line', label: 'یک جمله (روی پنل باز)', max: 160, rows: 2 },
          { type: 'textarea', name: 'chips', label: 'برچسب‌ها (روی پنل باز)', max: 120, rows: 3, hint: 'هر خط یک برچسب؛ حداکثر سه تا.' },
          { type: 'image', name: 'image', label: 'تصویر پنل', hint: 'مربع (۱۶۰۰×۱۶۰۰). سوژه در وسط و نیمهٔ بالا، پایین تصویر تیره و خالی؛ پنل بسته فقط نوار وسط را نشان می‌دهد.' },
          { type: 'text', name: 'kind', label: 'نوع', max: 80 },
          { type: 'text', name: 'audience', label: 'مخاطب', max: 160 },
          { type: 'textarea', name: 'problem', label: 'مسئله', max: 400, rows: 2 },
          { type: 'text', name: 'outputsLabel', label: 'عنوان فهرست خروجی', max: 40, hint: 'مثلاً «خروجی» یا «خروجی پیشنهادی».' },
          { type: 'textarea', name: 'outputs', label: 'خروجی‌ها', max: 800, rows: 6, hint: 'هر خط یک مورد.' },
          { type: 'text', name: 'duration', label: 'مدت', max: 120 },
          { type: 'text', name: 'price', label: 'قیمت', max: 120 },
          { type: 'text', name: 'button', label: 'متن دکمه', required: true, max: 40 },
          { type: 'boolean', name: 'hidden', label: 'پنهان' },
        ],
      },
    ],
    defaults: {
      items: [
        {
          slug: 'dealership-diagnosis',
          title: 'عارضه‌یابی و نقشهٔ راه هوشمندسازی نمایندگی خودرو',
          short: 'عارضه‌یابی نمایندگی',
          pain: 'گزارش‌های نامنظم، کارهای وابسته به مدیر',
          line: 'یک هفته کنار تیم شما؛ سه مشکل اصلی، با راه‌حل و شاخص.',
          chips: 'جلسهٔ ۹۰ دقیقه‌ای\nیک هفته بررسی\nگزارش مکتوب',
          image: img('/site-images/service-diagnosis-v2.webp', 'گوی قرمز ترک‌خورده‌ای که باز می‌شود و چرخ‌دنده‌های طلایی درونش پیداست', 1024, 1536),
          kind: 'مشاوره مدیریتی و سیستم‌سازی',
          audience: 'مدیران و مالکان نمایندگی‌های خودروساز',
          problem: 'ضعف نظارت مدیریتی، گزارش‌های نامنظم، ناهماهنگی واحدها و وابستگی زیاد کارها به پیگیری شخص مدیر.',
          outputsLabel: 'خروجی',
          outputs:
            'جلسهٔ ۹۰ دقیقه‌ای با مدیر\nیک هفته بررسی فرآیندهای منتخب\nشناسایی سه مشکل مهم\nگزارش مکتوب و اولویت‌بندی راهکارهای اجرایی\nپیشنهاد شاخص‌های سنجش عملکرد',
          duration: 'جلسهٔ ۹۰ دقیقه‌ای + یک هفته بررسی',
          price: 'بعد از جلسهٔ آشنایی',
          button: 'درخواست عارضه‌یابی',
          hidden: false,
        },
        {
          slug: 'tama',
          title: 'تاما؛ مدیریت فرآیند پذیرش تا ترخیص خودرو',
          short: 'استقرار تاما',
          pain: 'خودروی معطل، مشتری بی‌خبر',
          line: 'پذیرش تا ترخیص در یک پنل، و اپی که مشتری هر مرحله را در آن می‌بیند.',
          chips: 'پنل نمایندگی\nاپ مشتری\nآموزش کارکنان',
          image: img('/site-images/service-tama-v2.webp', 'سوئیچ خودرو آویخته از نخی که از کنف قرمز به سیم طلایی صاف تبدیل می‌شود', 1024, 1536),
          kind: 'استقرار نرم‌افزار و بهبود فرآیند',
          audience: 'نمایندگی‌ها و مراکز خدمات پس از فروش خودرو',
          problem: 'تأخیر در تحویل خودرو، فراموش‌شدن پیگیری‌ها، اطلاع‌رسانی نامناسب و نداشتن دید مدیریتی کافی.',
          // proposed, not promised: only what is operational and approved is installed
          outputsLabel: 'خروجی پیشنهادی',
          outputs:
            'راه‌اندازی نرم‌افزار تاما بر اساس قابلیت‌های عملیاتی تأییدشده\nثبت نوبت و پیگیری وضعیت خودرو\nپنل کاربران مرتبط\nداشبورد مدیریتی\nآموزش کارکنان\nاجرای آزمایشی و ارزیابی نتایج',
          duration: 'بعد از بررسی نیاز نمایندگی مشخص می‌شود',
          price: 'بعد از جلسهٔ آشنایی',
          button: 'درخواست معرفی تاما',
          hidden: false,
        },
        {
          slug: 'systems-dashboard',
          title: 'سیستم‌سازی و داشبورد مدیریت عملکرد',
          short: 'سیستم‌سازی و داشبورد',
          pain: 'گزارش‌های پراکنده، شاخص‌های نامعلوم',
          line: 'کارها مستند، مسئولیت‌ها روشن، و برای هر مدیر یک داشبورد.',
          chips: 'مستندسازی فرآیند\nشاخص عملکرد\nداشبورد مدیریتی',
          image: img('/site-images/service-systems-v1.webp', 'نخ‌های درهم که به خط‌های طلایی منظم تبدیل می‌شوند', 1600, 1600),
          kind: 'مشاوره و طراحی سیستم مدیریتی',
          audience: 'مدیران نمایندگی‌ها و کسب‌وکارهای خدماتی',
          problem: 'گزارش‌های پراکنده، نبود شاخص عملکرد مشخص، مسئولیت‌های نامشخص و کنترل دشوار فرآیندها.',
          outputsLabel: 'خروجی',
          outputs:
            'بررسی و مستندسازی فرآیندهای منتخب\nتعریف مسئولیت‌ها\nطراحی KPI\nداشبورد گزارش‌گیری مدیریتی\nشناسایی فرصت‌های اتوماسیون\nآموزش و ارزیابی نتایج اجرا',
          duration: 'بعد از جلسهٔ آشنایی و تعیین دامنهٔ پروژه',
          price: 'بعد از جلسهٔ آشنایی و تعیین دامنهٔ پروژه',
          button: 'درخواست سیستم‌سازی',
          hidden: false,
        },
        {
          slug: 'ai-workshop',
          title: 'کارگاه کاربردی هوش مصنوعی برای مدیران',
          short: 'کارگاه هوش مصنوعی',
          pain: 'هوش مصنوعی هست، روش به‌کارگیری‌اش نیست',
          line: 'سه ساعت کار عملی با ابزارهای واقعی، روی گزارش و تحلیل خود شما.',
          chips: 'کارگاه عملی\nمحرمانگی اطلاعات\nراهنمای کاربردی',
          image: img('/site-images/service-ai-v2.webp', 'نخ‌های قرمز درهم که وارد قابی شیشه‌ای با مغزی طلایی می‌شوند و خط‌های طلایی منظم از آن بیرون می‌آیند', 1024, 1536),
          kind: 'آموزش',
          audience: 'مدیران و کارکنان کلیدی کسب‌وکارها',
          problem: 'استفادهٔ محدود یا غیراصولی از هوش مصنوعی و نداشتن روش عملی برای استفاده از آن در مدیریت.',
          outputsLabel: 'خروجی',
          outputs:
            'کارگاه عملی با نمونه‌های واقعی\nکاربرد هوش مصنوعی در گزارش‌نویسی و تحلیل اطلاعات\nآموزش اصول محرمانگی اطلاعات\nتمرین عملی\nراهنمای کاربردی',
          duration: 'سه ساعت (پیشنهادی)',
          price: 'بعد از جلسهٔ آشنایی',
          button: 'درخواست کارگاه',
          hidden: false,
        },
      ],
    },
  }),
  'services.labels': section({
    key: 'services.labels',
    group: 'services',
    label: 'برچسب‌های صفحهٔ خدمات',
    fields: [
      { type: 'text', name: 'audience', label: 'برچسب مخاطب', required: true, max: 30 },
      { type: 'text', name: 'problem', label: 'برچسب مسئله', required: true, max: 30 },
      { type: 'text', name: 'duration', label: 'برچسب مدت', required: true, max: 30 },
      { type: 'text', name: 'price', label: 'برچسب قیمت', required: true, max: 30 },
      { type: 'text', name: 'details', label: 'عنوان جزئیات در پنجرهٔ درخواست', required: true, max: 40 },
      { type: 'text', name: 'hint', label: 'راهنمای کنار تیتر (لپ‌تاپ)', max: 80, hint: 'روی گوشی نشان داده نمی‌شود.' },
    ],
    defaults: {
      audience: 'مخاطب',
      problem: 'مسئله',
      duration: 'مدت',
      price: 'قیمت',
      details: 'جزئیات این خدمت',
      hint: 'روی هر خدمت بروید تا باز شود',
    },
  }),
  'services.form': section({
    key: 'services.form',
    group: 'services',
    label: 'فرم ثبت درخواست',
    description: 'متن پنجرهٔ فرم، برچسب‌ها، متن حریم خصوصی و پیام‌های موفقیت و خطا. پیام‌های خطای هر فیلد در کد ثابت‌اند چون سرور هم همان‌ها را برمی‌گرداند.',
    fields: [
      { type: 'text', name: 'title', label: 'عنوان پنجره', required: true, max: 80 },
      { type: 'text', name: 'serviceLabel', label: 'برچسب خدمت انتخاب‌شده', required: true, max: 40 },
      { type: 'text', name: 'nameLabel', label: 'برچسب نام', required: true, max: 40 },
      { type: 'text', name: 'businessLabel', label: 'برچسب کسب‌وکار', required: true, max: 60 },
      { type: 'text', name: 'phoneLabel', label: 'برچسب شماره تماس', required: true, max: 40 },
      { type: 'text', name: 'phonePlaceholder', label: 'راهنمای شماره تماس', max: 40 },
      { type: 'text', name: 'emailLabel', label: 'برچسب ایمیل', required: true, max: 40 },
      { type: 'text', name: 'needLabel', label: 'برچسب مشکل یا نیاز', required: true, max: 80 },
      { type: 'text', name: 'needPlaceholder', label: 'راهنمای مشکل یا نیاز', max: 160 },
      { type: 'textarea', name: 'privacy', label: 'متن حریم خصوصی (پیش از ارسال)', required: true, max: 300, rows: 2 },
      { type: 'text', name: 'submit', label: 'متن دکمهٔ ارسال', required: true, max: 40 },
      { type: 'textarea', name: 'success', label: 'پیام ثبت موفق', required: true, max: 300, rows: 2 },
      { type: 'textarea', name: 'networkError', label: 'پیام خطای ارتباط', required: true, max: 300, rows: 2 },
      { type: 'text', name: 'close', label: 'متن دکمهٔ بستن', required: true, max: 30 },
    ],
    defaults: {
      title: 'ثبت درخواست',
      serviceLabel: 'خدمت انتخاب‌شده',
      nameLabel: 'نام و نام خانوادگی',
      businessLabel: 'نام نمایندگی یا کسب‌وکار',
      phoneLabel: 'شماره تماس',
      phonePlaceholder: '۰۹۱۲۳۴۵۶۷۸۹',
      emailLabel: 'ایمیل',
      needLabel: 'مهم‌ترین مشکل یا نیاز مدیریتی',
      needPlaceholder: 'در یکی دو جمله بنویسید چه چیزی امروز بیشترین وقت یا هزینه را می‌گیرد.',
      privacy: 'اطلاعات شما صرفاً برای بررسی درخواست و تماس دربارهٔ خدمات استفاده می‌شود.',
      submit: 'ثبت درخواست',
      success: 'درخواست شما با موفقیت ثبت شد. حداکثر ظرف ۴۸ ساعت کاری برای هماهنگی با شما تماس می‌گیریم.',
      networkError: 'ارسال نشد — ارتباط با سرور برقرار نشد. دوباره تلاش کنید؛ اطلاعاتی که وارد کرده‌اید حفظ شده است.',
      close: 'بستن',
    },
  }),

  'contact.seo': section({
    key: 'contact.seo',
    group: 'contact',
    label: 'سئوی تماس',
    fields: SEO_FIELDS,
    defaults: {
      title: 'تماس',
      description: 'برای گفت‌وگو آماده‌ام — ایمیل، لینکدین، واتس‌اپ، اینستاگرام یا فرم پیام.',
      ogImage: noImage,
    },
  }),
  'contact.page': section({
    key: 'contact.page',
    group: 'contact',
    label: 'متن‌های صفحه',
    description: 'کانال‌های ارتباطی در «هویت و تماس» ویرایش می‌شوند.',
    fields: [
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 160, hint: INLINE_HINT },
      { type: 'textarea', name: 'lead', label: 'متن زیر تیتر', max: 500, rows: 3 },
      { type: 'text', name: 'channelsTitle', label: 'عنوان کادر راه‌های ارتباط', max: 80 },
      { type: 'text', name: 'formTitle', label: 'عنوان کادر فرم', max: 80 },
      { type: 'textarea', name: 'formIntro', label: 'جملهٔ زیر عنوان فرم', max: 300, rows: 2 },
      { type: 'text', name: 'directTitle', label: 'عنوان کادر پایین', max: 120 },
      { type: 'textarea', name: 'directText', label: 'متن کادر پایین', max: 600, rows: 3, hint: INLINE_HINT },
    ],
    defaults: {
      title: 'برای گفت‌وگو آماده‌ام',
      lead: 'اگر فکر می‌کنید کسب‌وکار شما به نظم بیشتر، سیستم بهتر یا استفاده کاربردی‌تر از هوش مصنوعی نیاز دارد، می‌توانیم گفت‌وگو را شروع کنیم.',
      channelsTitle: 'راه‌های ارتباط',
      formTitle: 'ارسال پیام',
      formIntro: 'چند خط بنویسید؛ خودم می‌خوانم و جواب می‌دهم.',
      directTitle: 'ترجیح می‌دهید مستقیم صحبت کنیم؟',
      directText:
        'می‌توانید از راه‌های ارتباطی بالا با من در تماس باشید. اگر مسئله‌ای را می‌خواهید با جزئیات بیشتر مطرح کنید، [فرم درخواست مشاوره](/consult) را پر کنید.',
    },
  }),
  'contact.form': section({
    key: 'contact.form',
    group: 'contact',
    label: 'فرم پیام',
    description: 'برچسب‌ها، راهنماها، دکمه و پیام موفقیت. موضوع‌های فرم در کد ثابت‌اند چون سرور آن‌ها را بررسی می‌کند.',
    fields: [
      { type: 'text', name: 'nameLabel', label: 'برچسب نام', required: true, max: 40 },
      { type: 'text', name: 'namePlaceholder', label: 'راهنمای نام', max: 80 },
      { type: 'text', name: 'contactLabel', label: 'برچسب راه ارتباطی', required: true, max: 40 },
      { type: 'text', name: 'contactPlaceholder', label: 'راهنمای راه ارتباطی', max: 80 },
      { type: 'text', name: 'subjectLabel', label: 'برچسب موضوع', required: true, max: 40 },
      { type: 'text', name: 'subjectPlaceholder', label: 'گزینهٔ خالی موضوع', max: 40 },
      { type: 'text', name: 'messageLabel', label: 'برچسب پیام', required: true, max: 40 },
      { type: 'text', name: 'messagePlaceholder', label: 'راهنمای پیام', max: 120 },
      { type: 'text', name: 'submit', label: 'متن دکمهٔ ارسال', required: true, max: 40 },
      { type: 'text', name: 'successTitle', label: 'عنوان پیام موفقیت', max: 80 },
      { type: 'textarea', name: 'successText', label: 'متن پیام موفقیت', max: 300, rows: 2 },
    ],
    defaults: {
      nameLabel: 'نام',
      namePlaceholder: 'نام و نام خانوادگی',
      contactLabel: 'راه ارتباطی',
      contactPlaceholder: 'ایمیل یا شماره تماس',
      subjectLabel: 'موضوع',
      subjectPlaceholder: 'انتخاب کنید',
      messageLabel: 'پیام',
      messagePlaceholder: 'توضیح کوتاهی درباره درخواست خود بنویسید…',
      submit: 'ارسال پیام',
      successTitle: 'پیامت رسید',
      successText: 'پیام را می‌خوانم و خودم جواب می‌دهم.',
    },
  }),

  // ---------------------------------------------------------------- articles
  'articles.seo': section({
    key: 'articles.seo',
    group: 'articles',
    label: 'سئوی فهرست یادداشت‌ها',
    fields: SEO_FIELDS,
    defaults: {
      title: 'یادداشت‌ها و تجربه‌ها',
      description: 'مرور ایده‌ها، تجربه‌های مدیریتی و استفاده کاربردی از هوش مصنوعی در کسب‌وکارها',
      ogImage: noImage,
    },
  }),
  'articles.index': section({
    key: 'articles.index',
    group: 'articles',
    label: 'سرصفحه و حالت خالی',
    fields: [
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 160, hint: INLINE_HINT },
      { type: 'textarea', name: 'lead', label: 'متن زیر تیتر', max: 400, rows: 2 },
      { type: 'text', name: 'emptyTitle', label: 'عنوان حالت خالی', max: 120 },
      { type: 'textarea', name: 'emptyText', label: 'متن حالت خالی', max: 300, rows: 2 },
      { type: 'link', name: 'emptyAction', label: 'دکمهٔ حالت خالی', optional: true },
      { type: 'text', name: 'relatedTitle', label: 'عنوان «خواندن بعدی» زیر مقاله', max: 60 },
    ],
    defaults: {
      title: 'یادداشت‌ها و تجربه‌ها',
      lead: 'مرور ایده‌ها، تجربه‌های مدیریتی و استفاده کاربردی از هوش مصنوعی در کسب‌وکارها',
      emptyTitle: 'هنوز یادداشتی منتشر نشده',
      emptyText: 'اولین یادداشت‌ها به‌زودی اینجا می‌آیند.',
      emptyAction: link('درباره من', '/about'),
      relatedTitle: 'خواندن بعدی',
    },
  }),

  // ---------------------------------------------------------------- misc
  'misc.author': section({
    key: 'misc.author',
    group: 'misc',
    label: 'جعبهٔ نویسنده زیر مقاله',
    fields: [
      { type: 'text', name: 'eyebrow', label: 'برچسب', max: 40 },
      { type: 'textarea', name: 'bio', label: 'معرفی', max: 400, rows: 3, hint: 'خالی بماند تا «معرفی کوتاه» هویت سایت بیاید.' },
      { type: 'link', name: 'primary', label: 'پیوند اول', optional: true },
      { type: 'link', name: 'secondary', label: 'پیوند دوم', optional: true },
    ],
    defaults: {
      eyebrow: 'نویسنده',
      bio: '',
      primary: link('دربارهٔ من ←', '/about'),
      secondary: link('عضویت در خبرنامه ←', '/newsletter'),
    },
  }),
  'misc.notFound': section({
    key: 'misc.notFound',
    group: 'misc',
    label: 'صفحهٔ ۴۰۴',
    fields: [
      { type: 'text', name: 'eyebrow', label: 'برچسب', max: 20 },
      { type: 'text', name: 'title', label: 'تیتر', required: true, max: 120 },
      { type: 'textarea', name: 'lead', label: 'متن', max: 300, rows: 2 },
      { type: 'link', name: 'primary', label: 'دکمهٔ اول', optional: true },
      { type: 'link', name: 'secondary', label: 'دکمهٔ دوم', optional: true },
      { type: 'text', name: 'navIntro', label: 'جملهٔ بالای پیوندها', max: 80 },
    ],
    defaults: {
      eyebrow: '۴۰۴',
      title: 'این صفحه وجود ندارد',
      lead: 'شاید نشانی اشتباه تایپ شده، یا نوشته‌ای که دنبالش بودی جابه‌جا شده.',
      primary: link('همهٔ مقالات', '/articles'),
      secondary: link('صفحهٔ اصلی', '/'),
      navIntro: 'یا از اینجا شروع کن:',
    },
  }),
} as const

export type SectionKey = keyof typeof SECTIONS
export type SectionValues<K extends SectionKey> = (typeof SECTIONS)[K]['defaults']

export function isSectionKey(key: string): key is SectionKey {
  return Object.prototype.hasOwnProperty.call(SECTIONS, key)
}

/** Sections in the order the admin lists them. */
export function sectionsByGroup(): { group: GroupKey; label: string; description: string; sections: { key: SectionKey; label: string; description?: string }[] }[] {
  return (Object.keys(GROUPS) as GroupKey[]).map((group) => ({
    group,
    label: GROUPS[group].label,
    description: GROUPS[group].description,
    sections: (Object.values(SECTIONS) as { key: SectionKey; group: GroupKey; label: string; description?: string }[])
      .filter((s) => s.group === group)
      .map((s) => ({ key: s.key, label: s.label, description: s.description })),
  }))
}
