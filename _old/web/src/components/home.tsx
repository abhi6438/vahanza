/** Pieces shared by the home / list screens: city name and contact buttons (search + filter: components/search.tsx). */
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ApiError, contactDriver, contactMechanic, type ListPage } from '../lib/api'
import { useAuth } from '../lib/auth'
import { placeName } from '../lib/catalog'
import { track } from '../lib/track'
import { Badge, Button, Icon } from './ui'

/** Name of the user's own city, for list titles ("Drivers near Rewa"). */
export function usePlaceName() {
  const { i18n } = useTranslation()
  const { profile } = useAuth()
  return profile?.district && profile.state ? placeName(`${profile.district}, ${profile.state}`, i18n.language) : ''
}

/**
 * Vehicle filter + "verified only".
 * Phones: one row that scrolls sideways (thumb-friendly). Desktop: chips wrap, nothing hidden.
 */
/** Call / WhatsApp. The number is fetched only on tap (and recorded), never shown in a list. */
export function ContactButtons({ reveal, message, target, extra }: { reveal: (via: 'call' | 'whatsapp') => Promise<{ phone: string }>; message: string; target: 'driver' | 'owner' | 'mechanic'; /** more buttons in the same row (WhatsApp becomes an icon) */ extra?: ReactNode }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<'' | 'call' | 'whatsapp'>('')
  const [error, setError] = useState('')
  async function go(via: 'call' | 'whatsapp') {
    setBusy(via)
    setError('')
    try {
      const { phone } = await reveal(via)
      track(via === 'call' ? 'tap_call' : 'tap_whatsapp', { target })
      if (via === 'call') window.location.href = `tel:+${phone}`
      else window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank')
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'too_many_contacts' ? t('err.too_many_contacts') : t('error.generic'))
    } finally {
      setBusy('')
    }
  }
  return (
    <div className="mt-2.5">
      {extra ? (
        <div className="flex gap-2">
          <Button variant="success" icon={Icon.phone} className="min-w-0 flex-1 whitespace-nowrap" loading={busy === 'call'} disabled={busy !== ''} onClick={() => void go('call')}>{t('card.call')}</Button>
          <Button variant="whatsapp" aria-label="WhatsApp" title="WhatsApp" className="shrink-0 !px-3" loading={busy === 'whatsapp'} disabled={busy !== ''} onClick={() => void go('whatsapp')}>{Icon.whatsapp}</Button>
          {extra}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="success" icon={Icon.phone} loading={busy === 'call'} disabled={busy !== ''} onClick={() => void go('call')}>{t('card.call')}</Button>
          <Button variant="whatsapp" icon={Icon.whatsapp} loading={busy === 'whatsapp'} disabled={busy !== ''} onClick={() => void go('whatsapp')}>WhatsApp</Button>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
    </div>
  )
}

/** Contact buttons for a driver card (used by owners). */
export function DriverContact({ driverId, name }: { driverId: string; name: string }) {
  const { i18n } = useTranslation()
  const msg = i18n.language === 'en' ? `Hello ${name}, I saw your profile on the app. Do you need driving work?` : `नमस्ते ${name} जी, ऐप पर आपकी प्रोफ़ाइल देखी। क्या आपको ड्राइवर का काम चाहिए?`
  return <ContactButtons target="driver" message={msg} reveal={(via) => contactDriver(driverId, via)} />
}

/** Contact buttons for a mechanic card (owners and drivers). The number is fetched only on tap. */
export function MechanicContact({ mechanicId, name }: { mechanicId: string; name: string }) {
  const { t } = useTranslation()
  return <ContactButtons target="mechanic" message={t('mech.waMsg', { name })} reveal={(via) => contactMechanic(mechanicId, via)} />
}

// ---------------------------------------------------------------- shared by the homes (driver / owner / mechanic) and lists
export function useGreeting() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const first = (profile?.name || '').trim().split(/\s+/)[0]
  return `${t('home.hello')}${first ? `, ${first}` : ''}`
}

export function TestBadge() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  return profile?.is_test ? <Badge tone="action">{t('home.testAccount')}</Badge> : null
}

export function CityLine({ city, onDark }: { city: string; onDark?: boolean }) {
  const { t } = useTranslation()
  if (!city) return <Link to="/setup?edit" className={onDark ? 'text-white/90 underline' : 'text-primary underline'}>{t('home.setPlace')}</Link>
  // a location pill: where the lists are centred
  return (
    <Link to="/setup?edit" className={`press inline-flex max-w-full items-center gap-1.5 rounded-full py-1 pl-2 pr-3 text-sm font-medium [&>svg]:size-icon-sm ${onDark ? 'bg-white/12 text-white ring-1 ring-inset ring-white/15 hover:bg-white/18' : 'bg-surface-2 text-text ring-1 ring-inset ring-border hover:ring-border-strong'}`}>
      <span className={onDark ? 'text-action' : 'text-primary'}>{Icon.pin}</span><span className="truncate">{city}</span><span className="opacity-60 [&>svg]:size-3.5">{Icon.down}</span>
    </Link>
  )
}

/** Generic paged list loader used by both homes. */
export function usePaged<T>(load: (offset: number) => Promise<ListPage<T>>, deps: unknown[]) {
  const [items, setItems] = useState<T[] | null>(null)
  const [total, setTotal] = useState<number | null>(null)
  const [place, setPlace] = useState<string | null>(null)
  const [more, setMore] = useState(false)
  const [error, setError] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    setItems(null)
    setError(false)
    load(0).then((r) => { if (alive) { setItems(r.items); setMore(r.has_more); setTotal(r.total ?? null); setPlace(r.place ?? null) } }).catch(() => alive && setError(true))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const r = await load(items?.length || 0)
      setItems((cur) => [...(cur || []), ...r.items])
      setMore(r.has_more)
    } finally {
      setLoadingMore(false)
    }
  }
  return { items, setItems, total, place, more, error, loadMore, loadingMore, retry: useCallback(() => setTick((n) => n + 1), []) }
}
