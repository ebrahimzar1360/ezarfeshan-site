import { db } from '@/lib/db'
import { getSection } from '@/lib/cms/content'
import { getServices } from '@/lib/content/services'
import { getChannels, getIdentity } from '@/lib/cms/site'
import { plainInline } from '@/lib/cms/tokens'
import { fa, yearsSince } from '@/lib/content/bio'

/**
 * The chatbot's entire world. Nothing here is fetched from anywhere but this
 * codebase and this database — no outside knowledge ever enters the prompt.
 *
 * Two layers:
 *   1. Static facts — identity, bio, consult pricing/policy, contact. Read
 *      from the same CMS sections the pages render, always included, and the reason the assistant can answer "who is this"
 *      or "how much does it cost" without a database round trip.
 *   2. Retrieved articles — the same pg_trgm similarity query api/search uses,
 *      run against the visitor's message so article-specific questions pull in
 *      the relevant published pieces instead of guessing from a title alone.
 *
 * If retrieval finds nothing, the static layer alone is still enough to answer
 * "who are you" / "what do you do" / "what does this cost" — the questions a
 * first-time visitor actually asks.
 */

async function staticFacts(): Promise<string> {
  const [site, channels, path, rolesS, credsS, metrics, fieldExample, services] = await Promise.all([
    getIdentity(),
    getChannels(),
    getSection('about.path'),
    getSection('about.roles'),
    getSection('about.credentials'),
    getSection('home.metrics'),
    getSection('about.example'),
    getServices(),
  ])
  const roles = rolesS.items.map((r) => `- ${r.title}${r.detail ? ` (${r.detail})` : ''}`).join('\n')
  const creds = credsS.items.map((c) => `- ${c.title}${c.note ? ` — ${c.note}` : ''}`).join('\n')
  const milestones = path.milestones
    .map((m) => `- ${m.yearPending ? '' : `${fa(m.year)}: `}${m.title} — ${m.body}`)
    .join('\n')
  const figures = metrics.items.map((m) => `- ${fa(yearsSince(m.startYear))} سال ${m.label}`).join('\n')
  // the services, so the assistant can point a visitor at the right one (the
  // homepage services map asks it exactly that)
  const serviceLines = services
    .map(
      (v) =>
        `- ${v.title}${v.kind ? ` (${v.kind})` : ''} — مخاطب: ${v.audience} — مسئله‌ای که حل می‌کند: ${v.problem} — مدت: ${v.duration} — درخواست: /services?service=${v.slug}`,
    )
    .join('\n')
  const contactLines = channels.map((c) => `- ${c.label}: ${c.value} (${c.href})`).join('\n')

  return `
درباره سایت و صاحب آن:
نام: ${site.name} (${site.nameLatin})
نقش: ${site.role}
جمله‌ی موقعیت‌یابی: ${plainInline(site.positioning)}
توضیح کوتاه: ${site.description}

آمار کلیدی:
${figures}

نقش‌های فعلی:
${roles}

مدارک و دوره‌ها:
${creds}

مسیر حرفه‌ای:
${milestones}
- ${path.todayTitle}: ${path.todayBody}

خدمات (صفحهٔ /services). وقتی کاربر مشکل کسب‌وکارش را توصیف کرد، یک یا حداکثر دو خدمتِ همین فهرست را که با مسئله‌اش جور است پیشنهاد کن، در یک جمله بگو چرا، و نشانی درخواست همان خدمت را بده. خدمتی بیرون از این فهرست نساز:
${serviceLines}

یک مثال میدانی (${fieldExample.title}):
مسئله: ${fieldExample.problem}
اقدام: ${fieldExample.action}
نتیجه: ${fieldExample.result}

مشاوره و قیمت‌گذاری — هر خط زیر عیناً روی صفحه‌ی /consult سایت نوشته شده است. وقتی این ارقام را می‌گویی، حتماً اضافه کن که «در صفحهٔ /consult نوشته شده»، تا کاربر بداند عدد از خودت نیست و بتواند خودش ببیند:
- در صفحه‌ی /consult نوشته شده: «اولین گفت‌وگو هزینه‌ای ندارد.»
- در صفحه‌ی /consult نوشته شده: «رقم ثابتی ندارم، چون دامنهٔ کار ثابت نیست — بازطراحی یک فرایند با سیستم‌سازی کل یک مجموعه فرق دارد. بیشتر پروژه‌ها در بازهٔ ۵۰ تا ۱۵۰ میلیون تومان جمع می‌شوند؛ کارهای کوچک‌تر و محدودتر زیر آن، و مجموعه‌های بزرگ‌تر بالای آن.» عدد دقیق بعد از گفت‌وگوی اول مشخص می‌شود. این تنها بازه‌ای است که اعلام شده — بازه یا رقم دیگری نساز و این بازه را به تعرفه‌ی ساعتی یا قیمت پکیج تبدیل نکن.
- برای شروع باید از صفحه‌ی /consult فرم درخواست مشاوره پر شود.
- در صفحه‌ی /contact نوشته شده که بعد از ارسال فرم، ظرف ۴۸ ساعت کاری جواب داده می‌شود — حتی اگر جواب این باشد که کار در حوزه‌ی کاری او نیست.

راه‌های تماس (صفحه‌ی /contact):
${contactLines}
- تلفن و نشانی فیزیکی روی سایت منتشر نمی‌شود؛ تماس از راه ایمیل، واتس‌اپ، لینکدین، اینستاگرام یا فرم صفحهٔ /contact است.

اطلاعاتی که روی سایت منتشر نشده — اگر دربارهٔ این‌ها پرسیدند، صریح بگو روی سایت نیست و به /contact یا فرم /consult ارجاع بده. هرگز برایشان جواب نساز:
- نام مشتری‌ها، نمونه‌کارهای اسم‌دار، تعداد پروژه‌ها یا تعداد مشتری
- درصد رشد، میزان درآمد، اندازه‌ی تیم، و هر عدد نتیجه‌محور دیگر
- قیمت پکیج مشخص یا تعرفه‌ی ساعتی — تنها چیزی که اعلام شده همان بازه‌ی بالاست

بخش‌های سایت:
- /articles — مقالات
- /topics — موضوع‌ها
- /resources — منابع قابل دانلود
- /about — درباره
- /consult — درخواست مشاوره
- /contact — تماس
`.trim()
}

const MAX_SNIPPET = 500

function trimBody(body: string): string {
  const stripped = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return stripped.length > MAX_SNIPPET ? `${stripped.slice(0, MAX_SNIPPET)}…` : stripped
}

async function relevantArticles(query: string) {
  if (query.trim().length < 2) return []

  try {
    return await db.$queryRaw<{ slug: string; title: string; excerpt: string; body: string }[]>`
      SELECT slug, title, excerpt, body
      FROM articles
      WHERE status = 'PUBLISHED'
        AND published_at <= NOW()
        AND (
          title ILIKE ${'%' + query + '%'}
          OR excerpt ILIKE ${'%' + query + '%'}
          OR body ILIKE ${'%' + query + '%'}
          OR similarity(title, ${query}) > 0.15
          OR similarity(excerpt, ${query}) > 0.15
        )
      ORDER BY
        GREATEST(similarity(title, ${query}), similarity(excerpt, ${query}) * 0.6) DESC,
        published_at DESC
      LIMIT 4
    `
  } catch (cause) {
    console.error('[chat:knowledge] article retrieval failed', cause)
    return []
  }
}

/** Built fresh per request: the static facts plus whatever articles the
 * visitor's own message matches. Keeping it per-request (not cached at module
 * scope) means a newly published article is answerable immediately — the same
 * reasoning that keeps lib/content/queries.ts filters function-scoped. */
export async function buildSiteContext(userMessage: string): Promise<string> {
  const articles = await relevantArticles(userMessage)

  const articleBlock = articles.length
    ? '\n\nمقاله‌های مرتبط منتشرشده در سایت:\n' +
      articles
        .map(
          (a, i) =>
            `[مقاله ${i + 1}] عنوان: ${a.title}\nنشانی: /articles/${a.slug}\nخلاصه: ${a.excerpt}\nمتن: ${trimBody(a.body)}`
        )
        .join('\n\n')
    : '\n\nهیچ مقاله‌ی منتشرشده‌ای با این سؤال هم‌خوانی نداشت.'

  return (await staticFacts()) + articleBlock
}
