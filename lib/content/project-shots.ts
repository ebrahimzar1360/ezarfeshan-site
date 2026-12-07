/**
 * Real screenshots of the owner's products (1405/09), taken from each app
 * running locally on fictional demo data — no real employee, customer or
 * figure appears in any of them. Desktop screens are 1600×1000 (a 1440×900
 * window), phone screens 585×996 (a 390×664 phone).
 *
 * Shown in a browser frame or a phone frame (components/site/ShotFrames.tsx).
 * The first desktop shot is the project's main picture; the first phone shot
 * rides on it, or the phones stand alone when there is no desktop shot.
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
const p = (name: string, alt: string): Shot => ({ src: `/projects/screens/${name}.webp`, width: 585, height: 996, device: 'phone', alt })

export const PROJECT_SHOTS: Readonly<Record<string, readonly Shot[]>> = {
  'performance-evaluation': [
    d('performance-1', 'کارنامهٔ فصلی یک کارمند نمونه با نمودار معیارها و روند سه‌ماهه'),
    d('performance-2', 'جدول نتایج فصل همهٔ پرسنل نمونه با نمره، درجه و پوشش داده'),
    d('performance-3', 'صفحهٔ آغاز سامانهٔ ارزیابی با کارهای این هفته و چهار قدم فصل'),
  ],
  tama: [
    d('tama-1', 'پنل نمایندگی تاما: نوبت‌های امروز و برنامهٔ کارگاه‌ها روی یک خط زمانی'),
    d('tama-2', 'صفحهٔ معرفی تاما برای مشتری با نمونهٔ نوبت‌گیری روی گوشی'),
    p('tama-phone-1', 'ورود به اپ مشتری تاما با شمارهٔ موبایل'),
  ],
  'organizational-intelligence': [
    d('intelligence-1', 'گانت کارهای تیم در اپلیکیشن هوش سازمانی، به تفکیک افراد'),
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
