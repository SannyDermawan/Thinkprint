import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { Status } from '../lib/types'

export const STATUS_LABEL: Record<Status, string> = {
  understands: 'Understands',
  fragile: 'Fragile',
  misconception: 'Misconception',
  unknown: 'Not yet known',
}

export const STATUS_HINT: Record<Status, string> = {
  understands: 'Right answer, right reason, and you knew it.',
  fragile: 'Right answer and reason, but you were guessing.',
  misconception: 'A confident idea that leads somewhere else.',
  unknown: "You haven't met this idea yet. That's fine.",
}

const STATUS_ICON: Record<Status, string> = { understands: '✓', fragile: '~', misconception: '!', unknown: '?' }

export function StatusBadge({ status, large }: { status: Status | null; large?: boolean }) {
  if (!status) return <span className={`badge none${large ? ' lg' : ''}`}>Not checked</span>
  return (
    <span className={`badge ${status}${large ? ' lg' : ''}`}>
      <span aria-hidden>{STATUS_ICON[status]}</span> {STATUS_LABEL[status]}
    </span>
  )
}

export function LogoMark({ className = 'logo-mark' }: { className?: string }) {
  const id = useId()
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0375A1" />
          <stop offset="1" stopColor="#123EB2" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="16" fill={`url(#${id})`} />
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
        <path d="M9.5 19.5c0-5 2.9-9 6.5-9s6.5 4 6.5 9" />
        <path d="M12.8 21.5c0-4.3 1.4-7.2 3.2-7.2s3.2 2.9 3.2 7.2" />
        <path d="M16 17.6v5.4" />
      </g>
    </svg>
  )
}

export function Chip({ selected, onClick, children, disabled }: { selected: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <motion.button
      type="button"
      className={`chip${selected ? ' on' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
      animate={selected ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={{ duration: 0.15 }}
    >
      {children}
    </motion.button>
  )
}

/** Fade-up once when scrolled into view (PRD 8.6). */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function CountUp({ to, duration = 0.9 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setV(to)
      return
    }
    const c = animate(0, to, { duration, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to, duration, reduce])
  return <span ref={ref}>{v}</span>
}

/** Small friendly mascot (P1): a round "thought print" with eyes. */
export type MascotMood = 'happy' | 'curious' | 'thinking' | 'cheer'

/**
 * Pip, Thinkprint's guide: a small SVG character (no stock art) that shows up at
 * the result moment and in Explore. Gently bobs and blinks; still under reduced motion.
 */
export function Mascot({ mood = 'happy', size = 64 }: { mood?: MascotMood; size?: number }) {
  const reduce = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const still = !!reduce
  const look = mood === 'curious' ? { x: 1.6, y: -1.6 } : mood === 'thinking' ? { x: -1.4, y: -1.8 } : { x: 0, y: 0.4 }
  const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden
      className="mascot"
      style={{ overflow: 'visible' }}
      animate={still ? undefined : { y: [0, -2.5, 0], rotate: mood === 'curious' ? [-4, -2, -4] : [0, 0, 0] }}
      transition={still ? undefined : loop(3.2)}
    >
      <defs>
        <linearGradient id={`pb-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38BDF8" />
          <stop offset=".45" stopColor="#1F6FEB" />
          <stop offset="1" stopColor="#1234A8" />
        </linearGradient>
        <radialGradient id={`ph-${uid}`} cx=".32" cy=".25" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="76" rx="18" ry="3" fill="#0B1B3F" opacity=".14" />
      {/* antenna */}
      <path d="M40 18 V9" stroke="#1F6FEB" strokeWidth="2.6" strokeLinecap="round" />
      <motion.circle cx="40" cy="7" r="4.2" fill="#7DD3FC" stroke="#fff" strokeWidth="1.4" animate={still ? undefined : { opacity: [1, 0.55, 1] }} transition={still ? undefined : loop(2.4)} />
      {/* arms */}
      {mood === 'cheer' ? (
        <g stroke="#1F6FEB" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M15 44 L7 30" />
          <path d="M65 44 L73 30" />
        </g>
      ) : mood === 'thinking' ? (
        <g stroke="#1F6FEB" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M14 50 L9 58" />
          <path d="M64 52 Q60 62 50 60" />
        </g>
      ) : (
        <g stroke="#1F6FEB" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M14 48 L8 56" />
          <path d="M66 48 L72 56" />
        </g>
      )}
      {/* body */}
      <rect x="12" y="17" width="56" height="54" rx="26" fill={`url(#pb-${uid})`} />
      <rect x="12" y="17" width="56" height="54" rx="26" fill={`url(#ph-${uid})`} />
      {/* fingerprint arcs, the Thinkprint mark */}
      <g fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.6" strokeLinecap="round">
        <path d="M24 64 c0-9 7-15 16-15 s16 6 16 15" />
        <path d="M30 66 c0-6 4-10 10-10 s10 4 10 10" />
      </g>
      {/* eyes */}
      <motion.g style={{ transformOrigin: '40px 38px', transformBox: 'view-box' }} animate={still ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }} transition={still ? undefined : { duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}>
        <ellipse cx="30" cy="38" rx="6.4" ry="7" fill="#fff" />
        <ellipse cx="50" cy="38" rx="6.4" ry="7" fill="#fff" />
        <circle cx={30 + look.x} cy={38 + look.y} r="3" fill="#0B1B3F" />
        <circle cx={50 + look.x} cy={38 + look.y} r="3" fill="#0B1B3F" />
        <circle cx={31 + look.x} cy={36.6 + look.y} r="1" fill="#fff" />
        <circle cx={51 + look.x} cy={36.6 + look.y} r="1" fill="#fff" />
      </motion.g>
      {mood === 'thinking' && <path d="M44 27 q6 -3 11 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
      {/* mouth */}
      {mood === 'cheer' ? (
        <path d="M31 50 q9 10 18 0 z" fill="#0B1B3F" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      ) : mood === 'happy' ? (
        <path d="M32 50 q8 6 16 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : mood === 'curious' ? (
        <ellipse cx="40" cy="52" rx="3" ry="3.4" fill="#fff" />
      ) : (
        <path d="M35 51 q6 4 11 -1" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      )}
      {mood === 'cheer' && !still && (
        <g fill="#7DD3FC">
          {[[6, 18], [74, 16], [70, 6]].map(([x, y], i) => (
            <motion.path key={i} d={`M${x} ${y - 4} l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2z`} animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.4, 1, 0.4] }} style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }} transition={loop(1.6, i * 0.3)} />
          ))}
        </g>
      )}
      {mood === 'thinking' && (
        <motion.text x="70" y="20" fontSize="14" fontWeight="800" fill="#1F6FEB" animate={still ? undefined : { y: [20, 16, 20], opacity: [0.6, 1, 0.6] }} transition={still ? undefined : loop(2.2)}>?</motion.text>
      )}
    </motion.svg>
  )
}

/** Pip with a speech bubble. */
export function MascotSay({ mood = 'happy', size = 64, children }: { mood?: MascotMood; size?: number; children: ReactNode }) {
  return (
    <motion.div className="mascot-say" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
      <Mascot mood={mood} size={size} />
      <div className="mascot-bubble">{children}</div>
    </motion.div>
  )
}

/** 3D-rendered illustration for a misconception family (Blender renders in /public/img). */
export function FamilyThumb({ id, size = 64 }: { id: string; size?: number }) {
  return (
    <span className="thumb" style={{ width: size, height: size }}>
      <img src={`/img/${id}-sm.webp`} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
    </span>
  )
}

/** Smoothly tweens a number whenever `value` changes (respects reduced motion). */
export function Tween({ value, decimals = 0, suffix = '', duration = 0.8 }: { value: number; decimals?: number; suffix?: string; duration?: number }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (reduce) {
      setV(value)
      from.current = value
      return
    }
    const c = animate(from.current, value, { duration, ease: [0.2, 0.8, 0.2, 1], onUpdate: (x) => setV(x) })
    from.current = value
    return () => c.stop()
  }, [value, duration, reduce])
  return <>{v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</>
}
