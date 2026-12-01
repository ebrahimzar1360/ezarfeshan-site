import type { CSSProperties } from 'react'

/**
 * The pillars' picture: nine sheets on a drafting board that change with the
 * step the visitor has scrolled to (1405/09, replacing the particle cloud).
 *
 *   processes  the sheets lie scattered and askew, and a dotted gold path
 *              threads them in order: the work, seen as it really runs
 *   systems    the same sheets snap into a clean three-by-three grid
 *   ai         the grid stays; lines light up between the sheets, the middle
 *              one turns into a burgundy hub, a few sheets grow charts
 *
 * One SVG, one set of shapes; only CSS transforms and opacity move between the
 * states (.pb-* in globals.css), so it costs nothing to run and holds still
 * under reduced motion. Colours come from tokens. Decorative: the text beside
 * it carries the meaning.
 */
export type BoardState = 'processes' | 'systems' | 'ai'

const W = 110
const H = 78

// grid centres (systems, ai) and the scattered ones (processes): x, y, rotation
const GRID = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [110 + (i % 3) * 130, 92 + Math.floor(i / 3) * 104] as const)
const SCATTER: readonly (readonly [number, number, number])[] = [
  [92, 96, -11],
  [236, 66, 7],
  [382, 112, -6],
  [138, 214, 9],
  [262, 196, -4],
  [388, 246, 13],
  [88, 322, -8],
  [232, 332, 5],
  [374, 342, -13],
]
// the order the dotted process path visits the scattered sheets
const PATH_ORDER = [0, 1, 2, 5, 4, 3, 6, 7, 8]
const RING = [0, 1, 2, 5, 8, 7, 6, 3, 0]
const CHARTS = new Set([0, 2, 6, 8])

const tileStyle = (i: number) =>
  ({
    '--i': i,
    '--sx': `${SCATTER[i]![0]}px`,
    '--sy': `${SCATTER[i]![1]}px`,
    '--sr': `${SCATTER[i]![2]}deg`,
    '--gx': `${GRID[i]![0]}px`,
    '--gy': `${GRID[i]![1]}px`,
  }) as CSSProperties

export function PillarsBoard({ state }: { state: BoardState }) {
  const processPath = PATH_ORDER.map((i, n) => `${n ? 'L' : 'M'}${SCATTER[i]![0]} ${SCATTER[i]![1]}`).join(' ')
  const ring = RING.map((i, n) => `${n ? 'L' : 'M'}${GRID[i]![0]} ${GRID[i]![1]}`).join(' ')
  const hub = GRID[4]!

  return (
    <svg viewBox="0 0 480 400" aria-hidden focusable="false" className="pb-board h-full w-full" data-state={state}>
      {/* processes: the dotted path through the scattered sheets */}
      <path d={processPath} className="pb-path fill-none stroke-gold" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />

      {/* ai: the network between the sheets of the grid */}
      <g className="pb-net fill-none stroke-gold" strokeWidth="2" strokeLinecap="round">
        <path d={ring} pathLength="1" />
        {GRID.map(([x, y], i) =>
          i === 4 ? null : <path key={i} d={`M${hub[0]} ${hub[1]} L${x} ${y}`} pathLength="1" />,
        )}
      </g>

      {GRID.map((_, i) => (
        <g key={i} className={`pb-tile ${i === 4 ? 'pb-hub' : ''}`} style={tileStyle(i)}>
          <rect x={-W / 2} y={-H / 2} width={W} height={H} rx="12" className="pb-sheet" />
          <rect x={-W / 2 + 14} y={-H / 2 + 14} width="40" height="7" rx="3.5" className="pb-head" />
          <rect x={-W / 2 + 14} y={-H / 2 + 30} width="74" height="5" rx="2.5" className="pb-line" />
          <rect x={-W / 2 + 14} y={-H / 2 + 41} width="58" height="5" rx="2.5" className="pb-line" />
          {CHARTS.has(i) && (
            <g className="pb-chart">
              {[10, 16, 12, 22].map((h, k) => (
                <rect key={k} x={-W / 2 + 14 + k * 12} y={H / 2 - 10 - h} width="7" height={h} rx="2" className={k === 3 ? 'fill-gold' : 'fill-forest/60'} />
              ))}
            </g>
          )}
          {i === 4 && (
            <g className="pb-core">
              <circle r="15" className="fill-gold" />
              <circle r="15" className="pb-pulse fill-none stroke-gold" strokeWidth="2" />
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}
