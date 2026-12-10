import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { MechanicCard } from '../components/cards'
import { CityLine, TestBadge, useGreeting, usePlaceName } from '../components/home'
import { Icon3D } from '../components/icon3d'
import { PinNudge } from '../components/nudges'
import { AppShell, HeroBar, WithRail } from '../components/shell'
import { useToast } from '../components/toast'
import { ButtonLink, Card, Icon, SectionTitle, Skeleton, Switch } from '../components/ui'
import { myShop, setShopOpen, type MyShop } from '../lib/api'
import { useAuth } from '../lib/auth'
import { track, trackScreen } from '../lib/track'

/** "आज दुकान खुली है": off = hidden from every mechanic list. Optimistic; rolls back on error. */
function ShopOpenSwitch({ onDark }: { onDark?: boolean }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { profile, mechanic, applyMe } = useAuth()
  const [on, setOn] = useState(mechanic?.is_open ?? true)
  const [busy, setBusy] = useState(false)
  const stored = mechanic?.is_open ?? true
  useEffect(() => { setOn(stored) }, [stored])     // the hero and rail copies stay in step
  async function toggle(next: boolean) {
    setOn(next)
    setBusy(true)
    try {
      await setShopOpen(next)
      if (mechanic && profile) applyMe({ exists: true, profile, driver: null, fleet: [], mechanic: { ...mechanic, is_open: next } })
      track('shop_open_set', { on: next })
      toast(next ? t('mech.home.openToast') : t('mech.home.closedToast'), { tone: 'success' })
    } catch {
      setOn(!next)
      toast(t('error.generic'), { tone: 'error' })
    } finally {
      setBusy(false)
    }
  }
  if (onDark) return (
    <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={() => void toggle(!on)}
      className="press flex h-12 w-full items-center gap-2.5 rounded-lg bg-white/10 px-3 text-left text-white ring-1 ring-inset ring-white/25 disabled:opacity-70">
      {on ? <span className="live-dot" /> : <span className="size-2.5 rounded-full bg-white/40" />}
      <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold">{on ? t('mech.home.open') : t('mech.home.closed')}</span>
      <span className="shrink-0 text-xs text-white/70 max-[359px]:hidden">{on ? t('mech.home.openShort') : t('mech.home.closedShort')}</span>
      <span className={`relative shrink-0 rounded-full transition-colors ${on ? 'bg-success' : 'bg-white/25'}`} style={{ width: 40, height: 24 }}>
        <span className="absolute rounded-full bg-white shadow transition-[left]" style={{ width: 20, height: 20, top: 2, left: on ? 18 : 2 }} />
      </span>
    </button>
  )
  return (
    <Card className={on ? 'border-success/40 bg-success-soft' : ''}>
      <Switch checked={on} disabled={busy} onChange={(v) => void toggle(v)}
        label={on ? t('mech.home.open') : t('mech.home.closed')} sub={on ? t('mech.home.openSub') : t('mech.home.closedSub')} />
    </Card>
  )
}

/** This week: people who opened the shop card / called. Not critical: hidden on error. */
function WeekCard() {
  const { t } = useTranslation()
  const [shop, setShop] = useState<MyShop | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => { myShop().then(setShop).catch(() => setError(true)) }, [])
  if (error) return null
  return (
    <Card>
      <p className="font-display text-lg font-semibold">{t('mech.home.week')}</p>
      {!shop ? <Skeleton className="mt-3 h-12" /> : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <li className="flex items-center gap-3 rounded-md bg-surface-2 px-3 py-2 ring-1 ring-inset ring-border"><Icon3D name="star" size="sm" /><span className="font-medium">{t('mech.home.views', { n: shop.views_week })}</span></li>
          <li className="flex items-center gap-3 rounded-md bg-surface-2 px-3 py-2 ring-1 ring-inset ring-border"><Icon3D name="phone" size="sm" /><span className="font-medium">{t('mech.home.calls', { n: shop.calls_week })}</span></li>
        </ul>
      )}
    </Card>
  )
}

function VerifyCard() {
  const { t } = useTranslation()
  return (
    <Card className="flex items-start gap-3">
      <Icon3D name="idcard" size="md" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('mech.home.verifyTitle')}</p>
        <p className="text-sm text-text-2">{t('mech.home.verifySub')}</p>
        <ButtonLink to="/verify" variant="secondary" size="sm" className="mt-2" onClick={() => track('verify_open', { from: 'mechanic_home' })}>{t('mech.home.verifyBtn')}</ButtonLink>
      </div>
    </Card>
  )
}

function TipCard() {
  const { t } = useTranslation()
  return <Card><p className="flex items-start gap-2.5 text-sm text-text-2"><span className="mt-0.5 shrink-0 text-primary [&>svg]:size-icon-sm">{Icon.sparkle}</span>{t('mech.home.tip')}</p></Card>
}

/** Mechanic home: shop open switch, this week's numbers, own card as customers see it, verify + MPIN nudges. */
export default function MechanicHome() {
  const { t } = useTranslation()
  const { profile, mechanic } = useAuth()
  const city = usePlaceName()
  const greeting = useGreeting()
  useEffect(() => { trackScreen('mechanic_home') }, [])
  if (!profile) return null
  const m = mechanic ?? { vehicles: [], work_types: [], on_road: false, timing: null, landmark: null, is_open: true }
  const notListed = !m.vehicles.length || !m.work_types.length
  const warn = notListed && (
    <Link to="/setup?edit" onClick={() => track('hidden_banner_tap', { role: 'mechanic' })}
      className="press flex items-center gap-2.5 rounded-lg border border-action/40 bg-warning-soft px-3 py-2 text-sm font-medium leading-snug text-warning shadow-sm">
      <span className="icon-tile size-8 shrink-0 bg-action text-on-action [&>svg]:size-icon-sm">{Icon.alert}</span>
      <span className="flex-1">{t('mech.home.notListed')}</span>
      {Icon.chevron}
    </Link>
  )
  const place = profile.district && profile.state ? city : ''
  const main = (
    <div className="flex flex-col gap-section">
      <WeekCard />
      <section>
        <SectionTitle className="mb-3" title={t('mech.home.cardTitle')}
          right={<Link to="/setup?edit" className="inline-flex min-h-ctl-sm shrink-0 items-end pb-0.5 font-semibold text-primary hover:underline">{t('mech.home.edit')}</Link>} />
        <div className="max-w-xl">
          <MechanicCard self data={{ name: profile.name || '', business_name: profile.business_name, photo_url: profile.photo_url, place, verified: profile.verified, open: m.is_open !== false, m }} />
        </div>
      </section>
    </div>
  )
  return (
    <AppShell title={greeting} sub={<CityLine city={city} />} width="wide" actions={<TestBadge />}
      heroTop={<HeroBar title={greeting} badge={<TestBadge />} />}
      hero={
        <>
          <div className="mb-2 min-w-0"><CityLine city={city} onDark /></div>
          <ShopOpenSwitch onDark />
        </>
      }>
      <WithRail main={main}
        mobileTop={<>{warn}{!profile.verified && <VerifyCard />}<PinNudge /></>}
        rail={
          <>
            <ShopOpenSwitch />
            {warn}
            {!profile.verified && <VerifyCard />}
            <PinNudge />
            <TipCard />
          </>
        } />
      <div className="mt-section lg:hidden"><TipCard /></div>
    </AppShell>
  )
}
