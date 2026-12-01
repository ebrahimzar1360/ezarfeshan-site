/**
 * The drawn picture of a pillar (process, system, AI): the poster of the
 * pillars' 3D stage and the whole picture where WebGL is not available. Same
 * symbols as the 3D objects (pillars-scene.ts): steel gears under a
 * magnifying glass; a database stack under a shield with a check; a chip with
 * "AI" on it. Decorative SVG. The processes and AI pictures use the same fixed,
 * true-to-life colours as their 3D objects (owner's call, 1405/09); the systems
 * one keeps the tokens.
 */
export type Kind = 'processes' | 'systems' | 'ai'

/** a gear path: `n` teeth around a ring, centred on (cx, cy) */
function gear(cx: number, cy: number, n: number, rOut: number, rIn: number) {
  const step = (Math.PI * 2) / n
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = i * step
    const pts: [number, number][] = [
      [rIn, a],
      [rOut, a + step * 0.18],
      [rOut, a + step * 0.48],
      [rIn, a + step * 0.66],
    ]
    pts.forEach(([r, t], j) => {
      d += `${i === 0 && j === 0 ? 'M' : 'L'}${(cx + Math.cos(t) * r).toFixed(2)} ${(cy + Math.sin(t) * r).toFixed(2)}`
    })
  }
  return d + 'Z'
}

export function PillarIllustration({ kind, className = 'size-32' }: { kind: Kind; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden focusable="false" className={className}>
      <ellipse cx="48" cy="88" rx="26" ry="4" className="fill-forest-deep/10" />
      {kind === 'processes' && (
        <g>
          <path d={gear(36, 44, 14, 21, 16.5)} className="fill-[#c9ced6]" />
          <circle cx="36" cy="44" r="6.5" className="fill-[#eef0f3]" />
          <path d={gear(62, 26, 10, 14, 11)} className="fill-[#d8a84e]" />
          <circle cx="62" cy="26" r="4.2" className="fill-[#eef0f3]" />
          <path d={gear(52, 68, 8, 11, 8.8)} className="fill-[#5c6470]" />
          <circle cx="52" cy="68" r="3.4" className="fill-[#eef0f3]" />
          <circle cx="60" cy="50" r="15" className="fill-white/45 stroke-[#e4e7eb]" strokeWidth="4" />
          <path d="M70 61l13 13" className="stroke-[#17181c]" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'systems' && (
        <g>
          {[62, 48, 34].map((y, i) => (
            <g key={y}>
              <rect x="16" y={y - 6} width="44" height="12" className={i === 1 ? 'fill-emerald' : 'fill-forest'} />
              <ellipse cx="38" cy={y + 6} rx="22" ry="6" className={i === 1 ? 'fill-emerald' : 'fill-forest'} />
              <ellipse cx="38" cy={y - 6} rx="22" ry="6" className="fill-forest-deep/40" />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={46 + k * 4.5} cy={y + 4 + k * 0.4} r="1.3" className="fill-gold" />
              ))}
            </g>
          ))}
          <ellipse cx="38" cy="28" rx="22" ry="6" className="fill-forest" />
          <path d="M70 40c5 2 9 2 13 1v14c0 9-6 15-13 18-7-3-13-9-13-18V41c4 1 8 1 13-1z" className="fill-gold" />
          <path d="M64 56l4 4 8-9" className="fill-none stroke-forest" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'ai' && (
        <g>
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k} className="fill-[#e2b85c]">
              <rect x={28 + k * 9} y="13" width="3.5" height="8" rx="1" />
              <rect x={28 + k * 9} y="75" width="3.5" height="8" rx="1" />
              <rect x="13" y={28 + k * 9} width="8" height="3.5" rx="1" />
              <rect x="75" y={28 + k * 9} width="8" height="3.5" rx="1" />
            </g>
          ))}
          <rect x="20" y="20" width="56" height="56" rx="7" className="fill-[#1b1f27]" />
          <rect x="27" y="27" width="42" height="42" rx="4" className="fill-[#272d38]" />
          <text x="48" y="57" textAnchor="middle" className="fill-[#9fd3ff] font-latin" fontSize="26" fontWeight="900">
            AI
          </text>
        </g>
      )}
    </svg>
  )
}
