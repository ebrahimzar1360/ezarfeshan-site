import { existsSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { PROJECT_SHOTS } from './project-shots'

describe('project screenshots', () => {
  const all = Object.values(PROJECT_SHOTS).flat()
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
