import { useId } from 'react'

/**
 * Decorative background layer for dark sections: a faint probability grid,
 * a bell curve, soft light orbs and drifting probability symbols.
 * Purely visual (aria-hidden), animations stop under prefers-reduced-motion.
 */
export function Decor({ variant = 'hero' }: { variant?: 'hero' | 'band' | 'cta' }) {
  const id = useId().replace(/:/g, '')
  const glyphs =
    variant === 'hero'
      ? [
          ['P(H) = ½', 48, 84, 0],
          ['H H H H H ?', 24, 93, 1.5],
          ['50%', 54, 16, 0.8],
          ['1/64', 90, 13, 2.2],
          ['P(A ∩ B) ≤ P(A)', 4, 12, 3],
          ['7 → 6/36', 91, 62, 2.6],
        ]
      : variant === 'band'
        ? [
            ['10,000 flips', 6, 14, 0],
            ['≈ 50%', 88, 80, 1.2],
            ['n → ∞', 80, 12, 2],
          ]
        : [
            ['P(H) = ½', 47, 8, 0],
            ['16%', 93, 46, 1],
            ['6/36', 46, 90, 2],
            ['1/64', 90, 90, 1.6],
          ]
  return (
    <div className={`decor decor-${variant}`} aria-hidden>
      <svg className="decor-svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`g${id}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          </pattern>
          <radialGradient id={`m${id}`} cx="50%" cy="45%" r="60%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`k${id}`}>
            <rect width="1200" height="700" fill={`url(#m${id})`} />
          </mask>
          <linearGradient id={`c${id}`} x1="0" x2="1">
            <stop offset="0" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="0.5" stopColor="#7dd3fc" stopOpacity="0.55" />
            <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1200" height="700" fill={`url(#g${id})`} mask={`url(#k${id})`} />
        {variant !== 'band' && (
          <>
            <path className="decor-curve" d="M0 620 C 300 620, 420 600, 520 430 S 680 120, 760 120 S 940 420, 1020 560 S 1150 620, 1200 620" fill="none" stroke={`url(#c${id})`} strokeWidth="2.5" />
            <path d="M0 640 C 300 640, 420 620, 520 450 S 680 140, 760 140 S 940 440, 1020 580 S 1150 640, 1200 640" fill="none" stroke="rgba(125,211,252,0.12)" strokeWidth="1" strokeDasharray="4 8" />
          </>
        )}
        {variant === 'band' &&
          Array.from({ length: 40 }, (_, i) => (
            <rect key={i} x={20 + i * 29} y={700 - (40 + 120 * Math.exp(-((i - 20) ** 2) / 60))} width="18" height={40 + 120 * Math.exp(-((i - 20) ** 2) / 60)} rx="4" fill="rgba(255,255,255,0.05)" />
          ))}
      </svg>
      <span className="orb o1" />
      <span className="orb o2" />
      {glyphs.map(([t, x, y, d]) => (
        <span key={t as string} className="glyph" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
          {t}
        </span>
      ))}
    </div>
  )
}
