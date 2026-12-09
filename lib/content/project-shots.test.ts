import { existsSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { SECTIONS } from '../cms/registry'
import { PHONE_PINNED, PROJECT_PINS, PROJECT_SHOTS, PROJECT_VIEWS } from './project-shots'

describe('project screenshots', () => {
  const all = [
    ...Object.values(PROJECT_SHOTS).flat(),
    ...Object.values(PROJECT_VIEWS).flatMap((p) => [...p.views, ...(p.phone ? [p.phone] : [])]),
  ]
  // next/image reserves the box from these numbers: a wrong one is layout shift
  it.each(all.map((s) => [s.src, s] as const))('%s matches its file', async (_, s) => {
    const file = join(process.cwd(), 'public', s.src)
    expect(existsSync(file)).toBe(true)
    const meta = await sharp(file).metadata()
    expect(meta.format).toBe('webp')
    expect([meta.width, meta.height]).toEqual([s.width, s.height])
    expect(s.alt.length).toBeGreaterThan(10)
  })
})

describe('project guide marks', () => {
  // every part listed beside a project's picture has its number on the picture
  const modules = (SECTIONS['projects.modules'].defaults as { items: { slug: string }[] }).items
  const slugs = [...new Set(modules.map((m) => m.slug))]
  it.each(slugs)('%s has one mark per listed part', (slug) => {
    const count = modules.filter((m) => m.slug === slug).length
    const marks = PHONE_PINNED.has(slug)
      ? (PROJECT_SHOTS[slug] ?? []).filter((s) => s.device === 'phone').length
      : (PROJECT_PINS[slug] ?? []).length
    expect(marks).toBeGreaterThanOrEqual(count)
    for (const [x, y] of PROJECT_PINS[slug] ?? []) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(100)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(100)
    }
  })
})

describe('project pages', () => {
  it.each(Object.entries(PROJECT_VIEWS))('%s labels every view and keeps one device', (_, p) => {
    expect(p.views.length).toBeGreaterThan(0)
    for (const view of p.views) expect(view.label.length).toBeGreaterThan(1)
    expect(new Set(p.views.map((view) => view.device)).size).toBe(1)
    if (p.phone) expect(p.phone.device).toBe('phone')
  })
})
