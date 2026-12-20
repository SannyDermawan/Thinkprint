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
export function Mascot({ mood = 'happy', size = 64 }: { mood?: 'happy' | 'curious'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="mascot-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1F7BEA" />
          <stop offset="1" stopColor="#123EB2" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="26" fill="url(#mascot-g)" />
      <g fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round">
        <path d="M14 40c0-11 8-20 18-20s18 9 18 20" />
      </g>
      <circle cx="24" cy="34" r="5" fill="#fff" />
      <circle cx="40" cy="34" r="5" fill="#fff" />
      <circle cx={mood === 'curious' ? 26 : 25} cy={mood === 'curious' ? 32 : 35} r="2.4" fill="#0B1B3F" />
      <circle cx={mood === 'curious' ? 42 : 41} cy={mood === 'curious' ? 32 : 35} r="2.4" fill="#0B1B3F" />
      {mood === 'happy' ? (
        <path d="M26 45c3 3 9 3 12 0" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      ) : (
        <circle cx="32" cy="46" r="2.6" fill="#fff" />
      )}
      <circle cx="32" cy="6" r="3" fill="#7DD3FC" />
      <path d="M32 9v6" stroke="#7DD3FC" strokeWidth="2" />
    </svg>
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
