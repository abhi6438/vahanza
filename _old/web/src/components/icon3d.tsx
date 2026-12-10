/**
 * Small 3D icons (Microsoft Fluent Emoji 3D, MIT — see assets/3d/LICENSE.md) for the main visual cues:
 * vehicles, driver, phone, place, bell, ID, done, mechanic, transport, parts, stats.
 * Rules: always next to a text label (the picture is decorative, alt=""), small (24–48 px), never on
 * navigation instead of words. Small UI icons (back, close, chevrons, form fields) stay Lucide (Icon.*).
 * Files are 96 px WebP (2× of 48 px), each < 8 KB, served as separate files (not inlined in the JS bundle)
 * and lazy-loaded unless `eager` (above-the-fold tiles).
 */
const files = import.meta.glob<string>('../assets/3d/*.webp', { eager: true, query: '?no-inline', import: 'default' })
const URLS: Record<string, string> = Object.fromEntries(Object.entries(files).map(([p, u]) => [p.slice(p.lastIndexOf('/') + 1, -5), u]))

export type Icon3DName =
  | 'truck' | 'trailer' | 'bus' | 'car' | 'tractor' | 'pickup' | 'auto'
  | 'driver' | 'phone' | 'pin' | 'bell' | 'idcard' | 'doc' | 'check' | 'wrench' | 'package' | 'gear' | 'chart'
  | 'handshake' | 'star' | 'gift' | 'megaphone' | 'lock'

export const has3D = (name: string): name is Icon3DName => name in URLS

const SIZE = { xs: 'size-6', sm: 'size-8', md: 'size-10', lg: 'size-12' } as const

export function Icon3D({ name, size = 'md', eager, className = '' }: { name: Icon3DName; size?: keyof typeof SIZE; eager?: boolean; className?: string }) {
  const src = URLS[name]
  if (!src) return null
  return (
    <img src={src} alt="" aria-hidden width={96} height={96} draggable={false}
      loading={eager ? 'eager' : 'lazy'} decoding="async"
      className={`inline-block shrink-0 select-none object-contain ${SIZE[size]} ${className}`} />
  )
}
