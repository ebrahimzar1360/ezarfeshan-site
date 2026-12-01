/**
 * The drawn picture of a pillar (process, system, AI): the poster of the
 * pillars' 3D stage and the whole picture where WebGL is not available. Same
 * symbols as the 3D objects (pillars-scene.ts): meshed gears; a database stack
 * under a shield with a check; a bulb with a gear inside. Decorative SVG;
 * colours from tokens.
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
          <path d={gear(40, 50, 14, 22, 17.5)} className="fill-forest" />
          <circle cx="40" cy="50" r="7" className="fill-gold" />
          <path d={gear(66, 30, 10, 15, 12)} className="fill-gold" />
          <circle cx="66" cy="30" r="4.5" className="fill-forest" />
          <path d={gear(62, 72, 8, 12, 9.5)} className="fill-emerald" />
          <circle cx="62" cy="72" r="3.6" className="fill-gold" />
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
          <ellipse cx="48" cy="46" rx="34" ry="11" className="fill-none stroke-gold/70" strokeWidth="1.2" transform="rotate(-14 48 46)" />
          <path d="M48 12c-13 0-22 9-22 21 0 8 4 13 8 17 2 2 3 5 3 8h22c0-3 1-6 3-8 4-4 8-9 8-17 0-12-9-21-22-21z" className="fill-white stroke-gold" strokeWidth="1.6" />
          <path d={gear(48, 33, 10, 9, 7)} className="fill-gold" />
          <circle cx="48" cy="33" r="2.6" className="fill-white" />
          {[60, 65, 70].map((y) => (
            <rect key={y} x="37" y={y} width="22" height="4" rx="2" className="fill-gold" />
          ))}
          <path d="M42 75h12l-3 5h-6z" className="fill-forest" />
          <circle cx="15" cy="52" r="3.4" className="fill-forest" />
          <circle cx="81" cy="40" r="2.8" className="fill-gold" />
        </g>
      )}
    </svg>
  )
}
