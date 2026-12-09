/**
 * Real screenshots of the owner's products (1405/09), taken from each app
 * running locally on fictional demo data — no real employee, customer or
 * figure appears in any of them. Desktop screens are 1600×1000 (a 1440×900
 * window), phone screens 585×1266 (a 390×844 phone).
 *
 * Shown in a browser frame or a phone frame (components/site/ShotFrames.tsx).
 * The first desktop shot is the project's main picture and the first phone
 * shot stands in front of it; a phone-only app shows its phones side by side.
 * On small screens every shot is one slide of a swipeable strip.
 * Order matters. To change a picture, replace its file at the same size.
 */
export type Shot = {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly device: 'desktop' | 'phone'
  readonly alt: string
}

const d = (name: string, alt: string): Shot => ({ src: `/projects/screens/${name}.webp`, width: 1600, height: 1000, device: 'desktop', alt })
const p = (name: string, alt: string): Shot => ({ src: `/projects/screens/${name}.webp`, width: 585, height: 1266, device: 'phone', alt })

export const PROJECT_SHOTS: Readonly<Record<string, readonly Shot[]>> = {
  'performance-evaluation': [
    d('performance-1', 'کارنامهٔ فصلی یک کارمند نمونه با نمودار معیارها و روند سه‌ماهه'),
    d('performance-2', 'جدول نتایج فصل همهٔ پرسنل نمونه با نمره، درجه و پوشش داده'),
    d('performance-3', 'صفحهٔ آغاز سامانهٔ ارزیابی با کارهای این هفته و چهار قدم فصل'),
  ],
  tama: [
    d('tama-1', 'پنل نمایندگی تاما: خودروهای امروز، برنامهٔ جایگاه‌های تعمیراتی و پروندهٔ یک خودرو در حال تعمیر'),
    d('tama-2', 'صفحهٔ معرفی تاما برای نمایندگی‌ها با نمای پنل و برنامهٔ کارگاه‌ها'),
    p('tama-phone-1', 'اپ مشتری تاما: پیگیری زندهٔ خودرو در حال تعمیر و زمان تحویل'),
    p('tama-phone-2', 'اپ مشتری تاما: وضعیت خودرو، مراحل کار و آخرین پیام تعمیرگاه'),
  ],
  'organizational-intelligence': [
    d('intelligence-1', 'گانت کارهای تیم در میز کار هوشمند، به تفکیک افراد'),
    d('intelligence-2', 'پروژه‌های جاری سازمان با پیشرفت و اعضا'),
    d('intelligence-3', 'تقویم ماه با مهلت کارها و رویدادها'),
  ],
  budgetyar: [
    d('budgetyar-1', 'داشبورد بودجه‌یار: درآمد، هزینه و نتیجهٔ مالی در برابر بودجه'),
    d('budgetyar-2', 'بودجهٔ شش‌ماهه با نسخه‌ها و سناریوهای بودجه'),
    d('budgetyar-3', 'گزارش انحراف بودجه با علت و اقدام'),
  ],
  gam: [
    p('gam-phone-1', 'صفحهٔ امروز در گام با کارهای مهم و عادت‌ها'),
    p('gam-phone-2', 'تقویم روزانهٔ گام با برنامهٔ ساعت‌به‌ساعت'),
    p('gam-phone-3', 'تمرکز در گام: کاشتن گیاه با هر جلسهٔ تمرکز'),
  ],
}

export function projectShots(slug: string): readonly Shot[] {
  return PROJECT_SHOTS[slug] ?? []
}

/**
 * Numbered marks on a project's first desktop shot, one per CMS module
 * (projects.modules) in the same order: mark ۱ sits on the part the first
 * module is about. Physical percentages of the picture (x from its left edge,
 * y from its top) — the screenshot is not mirrored in RTL, so these are not
 * logical. Measured on the files; move them if a picture is replaced.
 */
export const PROJECT_PINS: Readonly<Record<string, readonly (readonly [x: number, y: number])[]>> = {
  tama: [
    [32, 27.5], // the bays' timeline (clear of the phone standing in front)
    [42.5, 15.5], // today's figures
    [55.5, 71], // one car's file
    [84.5, 87], // customer app and SMS
  ],
  budgetyar: [
    [2.5, 10.5], // financial position at a glance
    [2.5, 50.5], // income and cost figures
    [29, 69], // budget against actual
    [2.5, 69], // variance alerts
  ],
  'performance-evaluation': [
    [61, 5.5], // the scorecard
    [81.5, 25], // the season's results, in the side menu
    [2.5, 74], // the personal charts
  ],
  'organizational-intelligence': [
    [2.5, 45.5], // the Gantt
    [28.5, 28.5], // the projects filter
    [81.5, 42.7], // the calendar, in the side menu
  ],
}

/**
 * A phone-only app has no desktop shot: its marks sit on its phones instead,
 * one per phone in the order of its shots (mark ۱ on the first phone).
 */
export const PHONE_PINNED: ReadonlySet<string> = new Set(['gam'])

export function projectPins(slug: string) {
  return PROJECT_PINS[slug] ?? []
}

/**
 * A project's own page (/projects/<slug>): the screens a visitor switches
 * between with the small buttons under the picture, each with a short label,
 * and the phone that stands in front of the browser. A phone-only app lists
 * its phones as views and has no companion phone. The homepage and /about
 * keep using PROJECT_SHOTS — the marks above are measured on those files.
 */
export type View = Shot & { readonly label: string }
export type ProjectViews = { readonly views: readonly View[]; readonly phone?: Shot }

const v = (shot: Shot, label: string): View => ({ ...shot, label })

export const PROJECT_VIEWS: Readonly<Record<string, ProjectViews>> = {
  'performance-evaluation': {
    views: [
      v(PROJECT_SHOTS['performance-evaluation']![0]!, 'کارنامهٔ فصلی'),
      v(PROJECT_SHOTS['performance-evaluation']![1]!, 'نتایج فصل'),
      v(PROJECT_SHOTS['performance-evaluation']![2]!, 'آغاز فصل'),
    ],
  },
  tama: {
    views: [
      v(d('tama-today', 'پنل نمایندگی تاما: خودروهای امروز و برنامهٔ جایگاه‌های تعمیراتی با داده‌های نمونه'), 'جایگاه‌های امروز'),
      v(d('tama-file', 'پروندهٔ یک خودروی نمونه در تاما با مراحل پذیرش، تشخیص و تعمیر'), 'پروندهٔ خودرو'),
      v(d('tama-summary', 'خلاصهٔ روز نمایندگی در تاما با شاخص‌های نوبت، پذیرش و تحویل'), 'خلاصهٔ روز'),
    ],
    phone: p('tama-phone-status', 'اپ مشتری تاما: وضعیت خودرو در حال تعمیر و مراحل انجام کار'),
  },
  'organizational-intelligence': {
    views: [
      v(PROJECT_SHOTS['organizational-intelligence']![0]!, 'گانت کارها'),
      v(PROJECT_SHOTS['organizational-intelligence']![1]!, 'پروژه‌ها'),
      v(PROJECT_SHOTS['organizational-intelligence']![2]!, 'تقویم'),
    ],
  },
  budgetyar: {
    views: [
      v(PROJECT_SHOTS.budgetyar![0]!, 'داشبورد مالی'),
      v(PROJECT_SHOTS.budgetyar![1]!, 'بودجهٔ شش‌ماهه'),
      v(PROJECT_SHOTS.budgetyar![2]!, 'گزارش انحراف'),
    ],
  },
  gam: {
    views: [
      v(PROJECT_SHOTS.gam![0]!, 'امروز'),
      v(PROJECT_SHOTS.gam![1]!, 'تقویم'),
      v(PROJECT_SHOTS.gam![2]!, 'تمرکز'),
    ],
  },
}

/** The page's screens; a project not listed falls back to its shots, unlabelled. */
export function projectViews(slug: string): ProjectViews {
  const own = PROJECT_VIEWS[slug]
  if (own) return own
  const shots = projectShots(slug)
  return { views: shots.map((s) => v(s, '')), phone: undefined }
}
