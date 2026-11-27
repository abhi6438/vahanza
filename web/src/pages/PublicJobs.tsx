import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { DriverCard, JobCard, MechanicCard } from '../components/cards'
import { DriverArt, DiscoverArt, SearchArt } from '../assets/illustrations'
import { Icon3D } from '../components/icon3d'
import { ShareJobButton } from '../components/growth'
import { JobItem } from '../components/jobs'
import { CityPicker } from '../components/places'
import { AppShell, BrandMark, CardGrid } from '../components/shell'
import { Button, CardSkeletons, Chip, Dialog, EmptyState, ErrorState, Frame, Icon, IconButton, Note, ThemeToggle } from '../components/ui'
import { geo, pub, type Job, type ListPage, type PublicJob, type PublicStats } from '../lib/api'
import { cleared, EMPTY_DRIVERS, EMPTY_JOBS, EMPTY_MECHANICS, isFiltered, presetVehicle, useListQuery, type AnyQuery } from '../lib/search'
import { SearchFilterBar } from '../components/search'
import { useAuth } from '../lib/auth'
import { brand } from '../lib/brand'
import { placeName, VEHICLES, type VehicleKey } from '../lib/catalog'
import { getSeeking, referralCode, seekPath, setNext, setSeeking, type Seeking } from '../lib/share'
import heroArt from '../assets/landing/hero.webp'
import ownersArt from '../assets/landing/owners.webp'
import driversArt from '../assets/landing/drivers.webp'
import ownerTruckArt from '../assets/landing/owner-truck.webp'
import { track, trackScreen } from '../lib/track'

/**
 * Sprint 8: jobs WITHOUT login. A driver sees real work in their city before giving a number;
 * the number + OTP are asked only on "Call / I'm interested", and the app then returns to that job.
 *   /start       "what are you looking for?"  work (driver) · drivers (owner) · mechanic (coming soon)
 *   /jobs        jobs, city first            /jobs/:code   one job (WhatsApp share link)
 *   /drivers     drivers, city first (first name + initial only, no photo)
 *   /mechanics   mechanics, city first (first name + initial and shop name, no photo / id)
 *   /parts, /transport   coming soon (one shared page)
 * The choice is remembered, so the next visit opens the right list. Names, photos and numbers of
 * owners and phone numbers of anyone are never shown here.
 */
type City = { district: string; state: string }
const CITY_KEY = 'vz-city'
const loadCity = (): City | null => { try { return JSON.parse(localStorage.getItem(CITY_KEY) || 'null') } catch { return null } }
const saveCity = (c: City) => { try { localStorage.setItem(CITY_KEY, JSON.stringify(c)) } catch { /* storage blocked */ } }
/** the city chosen on the chip is shared by both public lists */
const withSavedCity = <T extends AnyQuery>(q: T): T => { const c = loadCity(); return c ? { ...q, place: c, radius: q.place?.district === c.district ? q.radius : null } : q }

/** Paged no-login list that reloads when the search / filters change. */
function usePublicList<T>(load: (offset: number) => Promise<ListPage<T>>, query: AnyQuery) {
  const [items, setItems] = useState<T[] | null>(null)
  const [total, setTotal] = useState<number | null>(null)
  const [more, setMore] = useState(false)
  const [error, setError] = useState(false)
  const [tick, setTick] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const key = JSON.stringify(query)
  useEffect(() => {
    let alive = true
    setItems(null)
    setError(false)
    load(0).then((r) => { if (alive) { setItems(r.items); setMore(r.has_more); setTotal(r.total ?? null) } }).catch(() => alive && setError(true))
    return () => { alive = false }
  }, [key, tick]) // eslint-disable-line react-hooks/exhaustive-deps
  async function loadMore() {
    setLoadingMore(true)
    try {
      const r = await load(items?.length || 0)
      setItems((cur) => [...(cur || []), ...r.items])
      setMore(r.has_more)
    } finally { setLoadingMore(false) }
  }
  return { items, total, more, error, loadMore, loadingMore, retry: () => setTick((n) => n + 1) }
}

const asJob = (j: PublicJob): Job => ({
  ...j, check_flags: [], owner_name: null, business_name: null, owner_photo: null, distance_km: null, interested: false,
})

/** Header + width for the no-login pages. */
function PublicFrame({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { lang, setLang } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  // lists / shared job: back goes to "आप क्या ढूंढ रहे हैं?" to choose again
  const back = loc.pathname !== '/start' ? () => nav('/start') : null
  return (
    <Frame header={
      <header className="surface-hero" style={{ paddingTop: 'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))' }}>
        <div className="mx-auto flex h-header max-w-6xl items-center gap-2 px-4 md:px-6">
          {back && <IconButton tone="onDark" label={t('back')} onClick={back} className="-ml-2">{Icon.back}</IconButton>}
          <Link to="/start" className="flex min-w-0 flex-1 items-center gap-2.5">
            <BrandMark size={34} />
            <span className={`${back ? 'hidden min-[420px]:block' : 'hidden min-[360px]:block'} truncate font-display text-xl font-semibold`}>{brand.name}</span>
          </Link>
          <button type="button" onClick={() => void setLang(lang === 'hi' ? 'en' : 'hi')} aria-label={t('settings.language')}
            className="press inline-flex min-h-ctl-sm items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white/90 ring-1 ring-inset ring-white/20 hover:bg-white/12 [&>svg]:size-icon-sm">{Icon.globe}<span className="hidden sm:inline">{lang === 'hi' ? 'English' : 'हिंदी'}</span><span className="sm:hidden">{lang === 'hi' ? 'EN' : 'हि'}</span></button>
          <ThemeToggle tone="onDark" />
          <Button variant="action" size="sm" onClick={() => { track('public_login_tap'); nav('/login') }}>{t('pub.login')}</Button>
        </div>
      </header>
    }>
      <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-5 md:px-6">{children}</main>
    </Frame>
  )
}

function CityDialog({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (c: City) => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  function gps() {
    if (!navigator.geolocation) return setMsg(t('place.gpsFail'))
    setBusy(true)
    setMsg('')
    navigator.geolocation.getCurrentPosition(async (p) => {
      try {
        const h = await geo.reverse(p.coords.latitude, p.coords.longitude)
        onPick({ district: h.value.split(',')[0].trim(), state: h.state })
      } catch { setMsg(t('place.gpsNoPlace')) } finally { setBusy(false) }
    }, () => { setBusy(false); setMsg(t('place.gpsFail')) }, { timeout: 12000, maximumAge: 600000 })
  }
  return (
    <Dialog open={open} onClose={onClose} title={t('pub.pickCity')}>
      <Button variant="outline" block icon={Icon.pin} loading={busy} onClick={gps}>{t('place.gps')}</Button>
      {msg && <div className="mt-3"><Note tone="warn">{msg}</Note></div>}
      <div className="mt-4">
        <CityPicker multi={false} value={[]} onToggle={(_, h) => onPick({ district: h.en, state: h.state })} />
      </div>
    </Dialog>
  )
}

/** "Call the owner" without login: remember this job, then number + OTP. */
function useAskLogin() {
  const nav = useNavigate()
  return (code: string | undefined, from: string) => {
    track('public_contact_tap', { from })
    if (code) setNext(`/jobs/${code}`)
    nav('/login')
  }
}

function PublicJobCard({ job, onContact, full }: { job: PublicJob; onContact: () => void; full?: boolean }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const place = job.owner_district && job.owner_state ? placeName(`${job.owner_district}, ${job.owner_state}`, lang) : ''
  const actions = (
    <>
      <div className="mt-3 flex gap-2">
        <Button variant="success" block icon={Icon.phone} onClick={onContact}>{t('pub.callOwner')}</Button>
        <ShareJobButton post={job} from="public" iconOnly />
      </div>
    </>
  )
  return (
    <JobCard full={full}
      data={{ title: job.owner_verified ? t('pub.ownerVerified') : t('pub.owner'), verified: job.owner_verified, tick: job.owner_tick, premium: job.owner_premium, place, rating_avg: job.owner_rating_avg, rating_count: job.owner_rating_count, jobsDone: job.owner_jobs_done, fastReply: job.owner_fast_reply, post: { ...job, check_flags: [] } }}
      actions={actions} />
  )
}

function ReferralWelcome() {
  const { t } = useTranslation()
  const [name, setName] = useState<string | null>(null)
  useEffect(() => {
    const code = referralCode()
    if (code) pub.ref(code).then((r) => setName(r.name)).catch(() => {})
  }, [])
  if (!name) return null
  return <div className="mb-4"><Note tone="success" icon={Icon.gift}>{t('pub.invitedBy', { name })}</Note></div>
}

export default function PublicJobs() {
  const { code } = useParams()
  const { pathname } = useLocation()
  if (code) return <OneJob code={code} />
  if (pathname === '/drivers') return <DriverList />
  if (pathname === '/mechanics') return <MechanicList />
  if (pathname === '/parts') return <ComingSoon kind="parts" />
  if (pathname === '/transport') return <ComingSoon kind="transport" />
  if (pathname === '/start') return <Chooser />
  return <JobList />
}

/**
 * /start — the landing page (Nov 2026 redesign, "Connect. Drive. Grow."). Hero, a search card with two tabs
 * (find a driver / find a vehicle owner) that opens the matching no-login list with the city and vehicle
 * already picked, how it works, trust points, the two audiences, coming-soon services and a join banner.
 */
function Chooser() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const [jobs, setJobs] = useState<number | null>(null)
  const [drivers, setDrivers] = useState<number | null>(null)
  const [mechanics, setMechanics] = useState<number | null>(null)
  const [tab, setTab] = useState<'driver' | 'job'>(() => (getSeeking() === 'job' ? 'job' : 'driver'))
  const [city, setCity] = useState<City | null>(loadCity)
  const [vehicle, setVehicle] = useState<VehicleKey | ''>('')
  const [pickOpen, setPickOpen] = useState(false)
  useEffect(() => {
    trackScreen('public_start')
    pub.stats().then((s) => setJobs(s.drivers)).catch(() => {})
    pub.driverStats().then((s) => setDrivers(s.drivers)).catch(() => {})
    pub.mechanicStats().then((s) => setMechanics(s.mechanics)).catch(() => {})
  }, [])
  const go = (s: Seeking) => { setSeeking(s); track('seeking_set', { seeking: s }); nav(seekPath(s)) }
  const search = () => {
    presetVehicle(tab === 'driver' ? 'pub-drivers' : 'pub-jobs', vehicle || null)
    track('public_start_search', { seeking: tab, city: !!city, vehicle: vehicle || null })
    go(tab)
  }
  const join = () => { track('public_login_tap', { from: 'start_banner' }); nav('/login') }
  const cityName = city ? placeName(`${city.district}, ${city.state}`, lang) : ''
  const live = (n: number | null, key: string) => n ? <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success"><span className="live-dot" />{t(key, { n })}</span> : null
  const tabs = [
    { key: 'driver' as const, icon: Icon.users, label: t('pub.land.tabDriver') },
    { key: 'job' as const, icon: Icon.briefcase, label: t('pub.land.tabOwner') },
  ]
  const steps = [
    { icon: Icon.search, tone: 'bg-primary-soft text-primary' },
    { icon: Icon.idcard, tone: 'bg-accent-soft text-accent-ink' },
    { icon: Icon.phone, tone: 'bg-primary-soft text-primary' },
    { icon: Icon.check, tone: 'bg-accent-soft text-accent-ink' },
  ]
  const trust = [
    { icon: Icon.verified, tone: 'text-success' },
    { icon: Icon.lock, tone: 'text-primary' },
    { icon: Icon.gift, tone: 'text-accent-ink' },
    { icon: Icon.globe, tone: 'text-primary' },
  ]
  const audiences = [
    { key: 'driver' as const, img: ownersArt, title: t('pub.land.forOwners'), sub: t('pub.land.forOwnersSub'), alt: t('pub.land.forOwnersAlt'), cta: t('pub.land.tabDriver'), foot: live(drivers, 'pub.driversReady') },
    { key: 'job' as const, img: ownerTruckArt, title: t('pub.land.forDrivers'), sub: t('pub.land.forDriversSub'), alt: t('pub.land.forDriversAlt'), cta: t('pub.land.tabOwner'), foot: live(jobs, 'pub.wantedAll') },
  ]
  const soonBadge = <span className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">{t('soon')}</span>
  const soon = (['mechanic', 'parts', 'transport'] as const).map((k) => ({ key: k, art: <Icon3D name={SOON[k].icon} size="md" />, title: t(`pub.${SOON[k].t}`), sub: t(`pub.${SOON[k].t}Sub`) }))
  const ticks = [t('auth.point.free'), t('pub.land.ptTrust'), t('pub.land.ptSimple')]
  return (
    <PublicFrame>
      <ReferralWelcome />
      <div className="mx-auto max-w-6xl">
        {/* hero */}
        <section className="anim-rise grid items-center gap-5 rounded-xl border border-primary-border bg-primary-soft px-5 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8 lg:px-8 lg:py-8">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-bold leading-tight lg:text-5xl">{t('pub.land.title')}</h1>
            <p className="mt-3 text-xl font-semibold leading-snug lg:text-2xl">
              {t('pub.land.subPre')} <span className="text-primary">{t('pub.land.driver')}</span> {t('pub.land.or')} <span className="text-accent-ink">{t('pub.land.owner')}</span> {t('pub.land.subPost')}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {ticks.map((x) => (
                <li key={x} className="flex items-center gap-2 font-medium">
                  <span className="icon-tile size-6 rounded-full bg-success-soft text-success [&>svg]:size-3.5">{Icon.check}</span>{x}
                </li>
              ))}
            </ul>
          </div>
          <img src={heroArt} alt={t('pub.land.heroAlt')} width={836} height={260} className="h-auto w-full rounded-lg" />
        </section>

        {/* search card: who are you looking for → city → vehicle → the list */}
        <section className="anim-rise mt-5 overflow-hidden rounded-xl border border-border bg-surface" style={{ animationDelay: '60ms' }}>
          <div role="tablist" aria-label={t('pub.startTitle')} className="grid grid-cols-2 border-b border-border">
            {tabs.map((x) => (
              <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} onClick={() => setTab(x.key)}
                className={`press flex min-h-ctl-lg items-center justify-center gap-2 px-3 text-center font-display text-base font-semibold leading-tight sm:text-lg [&>svg]:size-icon-sm ${tab === x.key ? 'bg-primary text-on-primary' : 'bg-surface text-text hover:bg-surface-2'}`}>
                {x.icon}<span>{x.label}</span>
              </button>
            ))}
          </div>
          <div className="grid gap-4 p-card md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
            <div>
              <p className="mb-1.5 text-sm font-semibold text-text-2">{t('pub.land.city')}</p>
              <button type="button" onClick={() => setPickOpen(true)}
                className="press flex h-ctl-md w-full items-center gap-2 rounded-md border border-border bg-surface px-3 text-left hover:border-border-strong [&>svg]:size-icon-sm">
                <span className="text-primary">{Icon.pin}</span>
                <span className={`min-w-0 flex-1 truncate ${city ? 'font-semibold' : 'text-text-2'}`}>{cityName || t('pub.land.cityPh')}</span>
                <span className="text-text-2">{Icon.down}</span>
              </button>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-text-2">{t('pub.land.vehicle')}</span>
              <select value={vehicle} onChange={(e) => setVehicle(e.target.value as VehicleKey | '')}
                className="h-ctl-md w-full rounded-md border border-border bg-surface px-3 font-semibold text-text hover:border-border-strong">
                <option value="">{t('home.allVehicles')}</option>
                {VEHICLES.map((v) => <option key={v.key} value={v.key}>{v.label[lang === 'hi' ? 0 : 1]}</option>)}
              </select>
            </label>
            <Button variant="action" size="lg" icon={Icon.search} onClick={search} className="w-full md:w-auto md:min-w-52">{t('pub.land.search')}</Button>
          </div>
        </section>

        {/* how it works */}
        <section className="mt-10">
          <h2 className="text-center font-display text-2xl font-bold lg:text-3xl">{t('pub.land.howTitle', { brand: brand.name })}</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-grid">
            {steps.map((s, i) => (
              <li key={i} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-card">
                <span className={`icon-tile size-14 rounded-full [&>svg]:size-7 ${s.tone}`}>{s.icon}</span>
                <span className="min-w-0">
                  <strong className="flex items-center gap-2 font-display text-lg font-semibold leading-snug">
                    <span className="icon-tile size-6 rounded-full bg-primary text-xs text-on-primary">{i + 1}</span>{t(`pub.land.s${i + 1}`)}
                  </strong>
                  <span className="mt-0.5 block text-sm text-text-2">{t(`pub.land.s${i + 1}Sub`)}</span>
                </span>
              </li>
            ))}
          </ol>
          <ul className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-2 p-card lg:grid-cols-4">
            {trust.map((x, i) => (
              <li key={i} className={`flex items-center gap-2 font-semibold lg:justify-center [&>svg]:size-6 [&>svg]:shrink-0 ${x.tone}`}>
                {x.icon}<span className="text-sm text-text sm:text-base">{t(`pub.land.tr${i + 1}`)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* the two audiences */}
        <section className="mt-10 grid gap-4 md:grid-cols-2 lg:gap-grid">
          {audiences.map((a) => (
            <button key={a.key} type="button" onClick={() => go(a.key)}
              className="card-lift press group flex flex-col overflow-hidden rounded-lg border border-border bg-surface text-left">
              <img src={a.img} alt={a.alt} loading="lazy" className="aspect-[3/2] w-full bg-primary-soft object-cover object-top" />
              <span className="flex flex-1 flex-col p-card">
                <strong className="font-display text-xl font-bold">{a.title}</strong>
                <span className="mt-0.5 text-text-2">{a.sub}</span>
                {a.foot && <span className="mt-2">{a.foot}</span>}
                <span className="mt-3 inline-flex items-center gap-1 font-semibold text-primary">{a.cta} {Icon.chevron}</span>
              </span>
            </button>
          ))}
        </section>

        {/* coming soon / more services */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold">{t('pub.land.moreTitle')}</h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-3 lg:gap-grid">
            {soon.map((c) => (
              <button key={c.key} type="button" onClick={() => go(c.key)}
                className="card-lift press flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-card text-left">
                <span className="icon-tile size-12 rounded-lg bg-surface-2">{c.art}</span>
                <span className="min-w-0 flex-1">
                  <strong className="block font-display text-lg font-semibold leading-snug">{c.title}</strong>
                  <span className="mt-0.5 block text-sm text-text-2">{c.sub}</span>
                  {c.key !== 'mechanic' ? <span className="mt-1.5 block">{soonBadge}</span> : live(mechanics, 'pub.mechReady') && <span className="mt-1.5 block">{live(mechanics, 'pub.mechReady')}</span>}
                </span>
                <span className="icon-tile size-9 rounded-full bg-primary-soft text-primary">{Icon.chevron}</span>
              </button>
            ))}
          </div>
        </section>

        {/* join banner */}
        <section className="mt-10 grid items-center overflow-hidden rounded-xl border border-primary-border bg-primary-soft md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="p-5 lg:p-8">
            <h2 className="font-display text-2xl font-bold leading-tight lg:text-3xl">{t('pub.land.ctaTitle')}</h2>
            <p className="mt-1 text-text-2">{t('pub.land.ctaSub')}</p>
            <Button variant="action" size="lg" className="mt-4" onClick={join}>{t('pub.land.ctaBtn')} {Icon.chevron}</Button>
          </div>
          <img src={driversArt} alt="" aria-hidden loading="lazy" className="h-auto w-full self-end" />
        </section>
      </div>
      <CityDialog open={pickOpen} onClose={() => setPickOpen(false)} onPick={(c) => { saveCity(c); setCity(c); setPickOpen(false); track('public_city_set', { from: 'start' }) }} />
    </PublicFrame>
  )
}

/** Owners before login: drivers ready for work. "Call" asks for the number first, then opens the full list. */
function DriverList() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const [query, setQuery] = useListQuery('pub-drivers', EMPTY_DRIVERS, withSavedCity)
  const city = query.place
  const setCity = (c: City) => { saveCity(c); setQuery({ ...query, place: c, radius: null }) }
  const [pickOpen, setPickOpen] = useState(false)
  const [stats, setStats] = useState<{ drivers: number; drivers_here: number } | null>(null)
  const { items, total, more, error, retry, loadMore, loadingMore } = usePublicList((offset) => pub.drivers(query, { offset }), query)
  useEffect(() => { setSeeking('driver'); trackScreen('public_drivers'); track('public_drivers_view', { city: city?.district || null }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true
    pub.driverStats(city?.district).then((s) => alive && setStats(s)).catch(() => {})
    return () => { alive = false }
  }, [city?.district])
  const cityName = city ? placeName(`${city.district}, ${city.state}`, lang) : ''
  const here = !!city && (stats?.drivers_here || 0) > 0
  const title = here ? t('pub.driversIn', { n: stats!.drivers_here, city: cityName })
    : (stats?.drivers || 0) > 0 ? t('pub.driversReady', { n: stats!.drivers }) : t('pub.driversTitleEmpty')
  const askLogin = (from: string) => { track('public_contact_tap', { from, target: 'driver' }); setNext('/home'); nav('/login') }
  const filtered = isFiltered(query)
  return (
    <PublicFrame>
      <section className="mb-5">
        <h1 className="font-display text-3xl font-semibold leading-tight">{title}</h1>
        <p className="mt-1 text-text-2">{t('pub.driversSub')}</p>
      </section>
      <div className="mb-4">
        <SearchFilterBar kind="drivers" value={query} onChange={setQuery} keepPlace publicMode
          count={(q) => pub.drivers(q, { limit: 1 }).then((r) => r.total ?? r.items.length)}
          lead={<Chip selected={!!city} onClick={() => setPickOpen(true)} icon={Icon.pin}>{cityName || t('pub.pickCity')} <span className="text-[0.8em]">{Icon.down}</span></Chip>} />
        {filtered && items && <p className="mt-2 text-sm font-medium text-text-2" aria-live="polite">{t('sf.foundDrivers', { n: total ?? items.length, count: total ?? items.length })}</p>}
      </div>
      {error && <ErrorState onRetry={retry} />}
      {items?.length === 0 && (filtered
        ? <EmptyState art={<SearchArt />} title={t('home.emptyFilterTitle')} body={t('home.noDriversFilter')}
            action={<Button variant="outline" onClick={() => setQuery(cleared('drivers', query, true))}>{t('home.clearFilter')}</Button>} />
        : <EmptyState art={<DriverArt />} title={t('pub.driversEmptyTitle')} body={t('pub.driversEmptyBody')}
            action={<Button variant="action" onClick={() => askLogin('empty')}>{t('pub.postFree')}</Button>} />)}
      <CardGrid>
        {items === null && !error && <CardSkeletons count={4} height="h-64" />}
        {items?.map((d, i) => (
          <DriverCard key={`${d.name}-${i}`}
            data={{ history: d.history_count ? { count: d.history_count, confirmed: d.history_confirmed || 0, rehire: d.history_rehire || 0 } : undefined, lastWork: d.last_work, onLoginForMore: () => askLogin('history'), name: d.name || t('role.driver'), photo_url: null, verified: d.verified, tick: d.tick, premium: d.premium, rating_avg: d.rating_avg, rating_count: d.rating_count, top: d.top, jobs_done: d.jobs_done, place: d.district && d.state ? placeName(`${d.district}, ${d.state}`, lang) : '', d }}
            actions={<Button variant="success" block icon={Icon.phone} className="mt-3" onClick={() => askLogin('list')}>{t('pub.callDriver')}</Button>} />
        ))}
      </CardGrid>
      {more && <Button variant="outline" block className="mt-4" loading={loadingMore} onClick={() => void loadMore()}>{t('home.more')}</Button>}
      <section className="mt-8 rounded-lg border border-border bg-surface p-card shadow-sm">
        <p className="font-semibold">{t('pub.howTitle')}</p>
        <ol className="mt-2 space-y-1.5 text-text-2">
          {[1, 2, 3].map((n) => <li key={n} className="flex gap-2"><span className="font-semibold text-primary">{n}.</span>{t(`pub.ownerHow${n}`)}</li>)}
        </ol>
      </section>
      <CityDialog open={pickOpen} onClose={() => setPickOpen(false)} onPick={(c) => { setCity(c); setPickOpen(false); track('public_city_set') }} />
    </PublicFrame>
  )
}

/** Owners / drivers before login: mechanics near the chosen city. "Call" asks for the number first, then opens the list. */
function MechanicList() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const [query, setQuery] = useListQuery('pub-mechanics', EMPTY_MECHANICS, withSavedCity)
  const city = query.place
  const setCity = (c: City) => { saveCity(c); setQuery({ ...query, place: c, radius: null }) }
  const [pickOpen, setPickOpen] = useState(false)
  const [stats, setStats] = useState<{ mechanics: number; mechanics_here: number } | null>(null)
  const { items, total, more, error, retry, loadMore, loadingMore } = usePublicList((offset) => pub.mechanics(query, { offset }), query)
  useEffect(() => { setSeeking('mechanic'); trackScreen('public_mechanics'); track('public_mechanics_view', { city: city?.district || null }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true
    pub.mechanicStats(city?.district).then((s) => alive && setStats(s)).catch(() => {})
    return () => { alive = false }
  }, [city?.district])
  const cityName = city ? placeName(`${city.district}, ${city.state}`, lang) : ''
  const here = !!city && (stats?.mechanics_here || 0) > 0
  const title = here ? t('pub.mechIn', { n: stats!.mechanics_here, city: cityName })
    : (stats?.mechanics || 0) > 0 ? t('pub.mechReady', { n: stats!.mechanics }) : t('pub.mechTitleEmpty')
  const askLogin = (from: string) => { track('public_contact_tap', { from, target: 'mechanic' }); setNext('/mechanics'); nav('/login') }
  const join = () => {
    track('mechanic_join_tap', { from: 'public_list' })
    try { sessionStorage.setItem('vz-inv', 'mechanic') } catch { /* storage blocked: they pick the role */ }
    nav('/login')
  }
  const filtered = isFiltered(query)
  return (
    <PublicFrame>
      <section className="mb-5">
        <h1 className="flex items-center gap-2.5 font-display text-3xl font-semibold leading-tight"><Icon3D name="wrench" size="sm" eager /><span className="min-w-0">{title}</span></h1>
        <p className="mt-1 text-text-2">{t('pub.mechListSub')}</p>
      </section>
      <div className="mb-4">
        <SearchFilterBar kind="mechanics" value={query} onChange={setQuery} keepPlace publicMode
          count={(q) => pub.mechanics(q, { limit: 1 }).then((r) => r.total ?? r.items.length)}
          lead={<Chip selected={!!city} onClick={() => setPickOpen(true)} icon={Icon.pin}>{cityName || t('pub.pickCity')} <span className="text-[0.8em]">{Icon.down}</span></Chip>} />
        {filtered && items && <p className="mt-2 text-sm font-medium text-text-2" aria-live="polite">{t('mech.list.found', { n: total ?? items.length })}</p>}
      </div>
      {error && <ErrorState onRetry={retry} />}
      {items?.length === 0 && (filtered
        ? <EmptyState art={<SearchArt />} title={t('mech.list.emptyFilter')}
            action={<Button variant="outline" onClick={() => setQuery(cleared('mechanics', query, true))}>{t('home.clearFilter')}</Button>} />
        : <EmptyState art={<Icon3D name="wrench" size="lg" />} title={t('pub.mechEmptyTitle')} body={t('pub.mechEmptyBody')}
            action={<Button variant="outline" onClick={join}>{t('pub.mechJoinBtn')}</Button>} />)}
      <CardGrid>
        {items === null && !error && <CardSkeletons count={4} height="h-64" />}
        {items?.map((m, i) => (
          <MechanicCard key={`${m.business_name}-${m.name}-${i}`}
            data={{ name: m.name || '', business_name: m.business_name, photo_url: null, verified: m.verified, open: true, rating_avg: m.rating_avg, rating_count: m.rating_count,
              landmark: m.landmark, place: m.district && m.state ? placeName(`${m.district}, ${m.state}`, lang) : '', m }}
            actions={<Button variant="success" block icon={Icon.phone} className="mt-3" onClick={() => askLogin('list')}>{t('pub.callMechanic')}</Button>} />
        ))}
      </CardGrid>
      {more && <Button variant="outline" block className="mt-4" loading={loadingMore} onClick={() => void loadMore()}>{t('mech.list.more')}</Button>}
      <section className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-card shadow-sm">
          <p className="font-semibold">{t('pub.howTitle')}</p>
          <ol className="mt-2 space-y-1.5 text-text-2">
            {[1, 2, 3].map((n) => <li key={n} className="flex gap-2"><span className="font-semibold text-primary">{n}.</span>{t(`pub.mechHow${n}`)}</li>)}
          </ol>
        </div>
        <div className="flex flex-col rounded-lg border border-border bg-surface p-card shadow-sm">
          <p className="flex items-center gap-2 font-semibold"><Icon3D name="wrench" size="xs" />{t('pub.mechJoinTitle')}</p>
          <p className="mt-1 flex-1 text-text-2">{t('pub.mechJoinSub')}</p>
          <Button variant="secondary" className="mt-3 self-start" icon={Icon.plus} onClick={join}>{t('pub.mechJoinBtn')}</Button>
        </div>
      </section>
      <CityDialog open={pickOpen} onClose={() => setPickOpen(false)} onPick={(c) => { setCity(c); setPickOpen(false); track('public_city_set') }} />
    </PublicFrame>
  )
}

/** The coming-soon choices: picture, i18n prefixes (pub.<t>, pub.<t>Sub on the chooser; pub.<p>Title/Sub/1-3 on the page). */
const SOON = {
  mechanic: { icon: 'wrench', t: 'wantMechanic', p: 'mech', screen: 'public_mechanics' },
  parts: { icon: 'gear', t: 'wantParts', p: 'parts', screen: 'public_parts' },
  transport: { icon: 'package', t: 'wantTransport', p: 'trans', screen: 'public_transport' },
} as const

/** Coming soon (mechanic / used parts / transport): explains what is coming and lets people join as driver / owner meanwhile. No forms, nothing saved. */
function ComingSoon({ kind }: { kind: keyof typeof SOON }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const s = SOON[kind]
  useEffect(() => { setSeeking(kind); trackScreen(s.screen) }, [kind, s.screen])
  return (
    <PublicFrame>
      <div className="anim-rise mx-auto max-w-xl rounded-lg border border-border bg-surface p-5 text-center shadow-sm">
        <div className="flex justify-center"><span className="icon-tile size-20 rounded-xl bg-surface-2"><Icon3D name={s.icon} size="lg" eager /></span></div>
        <span className="mt-3 inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">{t('soon')}</span>
        <h1 className="mt-2 font-display text-2xl font-bold">{t(`pub.${s.p}Title`)}</h1>
        <p className="mt-1 text-text-2">{t(`pub.${s.p}Sub`)}</p>
        <ul className="mx-auto mt-4 max-w-sm space-y-2 text-left">
          {[1, 2, 3].map((n) => <li key={n} className="flex items-start gap-2.5"><span className="icon-tile mt-0.5 size-6 rounded-full bg-success-soft text-success [&>svg]:size-3.5">{Icon.check}</span>{t(`pub.${s.p}${n}`)}</li>)}
        </ul>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" icon={Icon.briefcase} onClick={() => { setSeeking('job'); nav('/jobs') }}>{t('pub.wantWork')}</Button>
          <Button variant="outline" icon={Icon.users} onClick={() => { setSeeking('driver'); nav('/drivers') }}>{t('pub.wantDriver')}</Button>
        </div>
      </div>
    </PublicFrame>
  )
}

function JobList() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const askLogin = useAskLogin()
  const [query, setQuery] = useListQuery('pub-jobs', EMPTY_JOBS, withSavedCity)
  const city = query.place
  const setCity = (c: City) => { saveCity(c); setQuery({ ...query, place: c, radius: null }) }
  const [pickOpen, setPickOpen] = useState(false)
  const [stats, setStats] = useState<PublicStats | null>(null)
  const { items, total, more, error, retry, loadMore, loadingMore } = usePublicList((offset) => pub.jobs(query, { offset }), query)
  const filtered = isFiltered(query)
  useEffect(() => { setSeeking('job'); trackScreen('public_jobs'); track('public_jobs_view', { city: city?.district || null }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true
    pub.stats(city?.district).then((s) => alive && setStats(s)).catch(() => {})
    return () => { alive = false }
  }, [city?.district])

  const cityName = city ? placeName(`${city.district}, ${city.state}`, lang) : ''
  const here = !!city && (stats?.drivers_here || 0) > 0
  const title = here ? t('pub.wantedIn', { n: stats!.drivers_here, city: cityName })
    : (stats?.drivers || 0) > 0 ? t('pub.wantedAll', { n: stats!.drivers }) : t('pub.titleEmpty')


  return (
    <PublicFrame>
      <ReferralWelcome />
      <section className="mb-5">
        <h1 className="font-display text-3xl font-semibold leading-tight">{title}</h1>
        <p className="mt-1 text-text-2">{t('pub.sub')}</p>
        {city && stats && !here && stats.drivers > 0 && <p className="mt-1 text-sm text-text-2">{t('pub.noneInCity', { city: cityName })}</p>}
        {stats && (stats.hired || 0) > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
            {Icon.check}{city && (stats.hired_here || 0) > 0 ? t('pub.hiredIn', { n: stats.hired_here, city: cityName }) : t('pub.hiredAll', { n: stats.hired })}
          </p>
        )}
      </section>
      <div className="mb-4">
        <SearchFilterBar kind="jobs" value={query} onChange={setQuery} keepPlace publicMode
          count={(q) => pub.jobs(q, { limit: 1 }).then((r) => r.total ?? r.items.length)}
          lead={<Chip selected={!!city} onClick={() => setPickOpen(true)} icon={Icon.pin}>{cityName || t('pub.pickCity')} <span className="text-[0.8em]">{Icon.down}</span></Chip>} />
        {filtered && items && <p className="mt-2 text-sm font-medium text-text-2" aria-live="polite">{t('sf.foundJobs', { n: total ?? items.length, count: total ?? items.length })}</p>}
      </div>
      {error && <ErrorState onRetry={retry} />}
      {items?.length === 0 && (filtered
        ? <EmptyState art={<SearchArt />} title={t('home.emptyFilterTitle')} body={t('home.noJobsFilter')}
            action={<Button variant="outline" onClick={() => setQuery(cleared('jobs', query, true))}>{t('home.clearFilter')}</Button>} />
        : <EmptyState art={<DiscoverArt />} title={t('pub.emptyTitle')} body={t('pub.emptyBody')}
            action={<Button variant="action" onClick={() => askLogin(undefined, 'empty')}>{t('pub.joinFree')}</Button>} />)}
      <CardGrid>
        {items === null && !error && <CardSkeletons count={4} height="h-72" />}
        {items?.map((j) => <PublicJobCard key={j.id} job={j} onContact={() => askLogin(j.share_code, 'list')} />)}
      </CardGrid>
      {more && <Button variant="outline" block className="mt-4" loading={loadingMore} onClick={() => void loadMore()}>{t('home.moreJobs')}</Button>}

      <section className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-card shadow-sm">
          <p className="font-semibold">{t('pub.howTitle')}</p>
          <ol className="mt-2 space-y-1.5 text-text-2">
            {[1, 2, 3].map((n) => <li key={n} className="flex gap-2"><span className="font-semibold text-primary">{n}.</span>{t(`pub.how${n}`)}</li>)}
          </ol>
        </div>
        <div className="flex flex-col rounded-lg border border-border bg-surface p-card shadow-sm">
          <p className="font-semibold">{t('pub.ownerTitle')}</p>
          <p className="mt-1 flex-1 text-text-2">{t('pub.ownerSub')}</p>
          <Button variant="primary" className="mt-3 self-start" icon={Icon.users} onClick={() => { setSeeking('driver'); nav('/drivers') }}>{t('pub.ownerCta')}</Button>
        </div>
      </section>
      <CityDialog open={pickOpen} onClose={() => setPickOpen(false)} onPick={(c) => { setCity(c); setPickOpen(false); track('public_city_set') }} />
    </PublicFrame>
  )
}

/** One shared job. Signed out: "Call" asks for the number first. Signed in: the normal job card. */
function OneJob({ code }: { code: string }) {
  const { t } = useTranslation()
  const { status, profile } = useAuth()
  const askLogin = useAskLogin()
  const [job, setJob] = useState<PublicJob | null>(null)
  const [error, setError] = useState<'' | 'missing' | 'net'>('')
  useEffect(() => {
    trackScreen('shared_job')
    track('public_jobs_view', { job: code })
    pub.job(code).then(setJob).catch((e) => setError(e?.status === 404 ? 'missing' : 'net'))
  }, [code])

  const signedIn = status === 'ready'
  const body = (
    <div className="mx-auto max-w-xl">
      {!signedIn && <ReferralWelcome />}
      {error === 'net' && <ErrorState onRetry={() => window.location.reload()} />}
      {error === 'missing' && <EmptyState art={<SearchArt />} title={t('pub.missingTitle')} body={t('pub.missingBody')} />}
      {!job && !error && <CardSkeletons count={1} height="h-80" />}
      {job && job.open === false && <div className="mb-3"><Note tone="warn">{t('pub.filled')}</Note></div>}
      {job && (signedIn && profile?.role === 'driver' && job.open !== false
        ? <JobItem job={asJob(job)} />
        : signedIn
          ? <JobCard data={{ title: t('pub.owner'), verified: job.owner_verified, place: '', post: { ...job, check_flags: [] } }} actions={<ShareJobButton post={job} from="shared" />} />
          : job.open !== false
            ? <div className="rounded-lg border border-border bg-surface p-card shadow-sm"><PublicJobCard job={job} full onContact={() => askLogin(code, 'shared')} /></div>
            : null)}
      <Link to={signedIn ? '/home' : '/jobs'} className="mt-5 flex min-h-ctl-md items-center justify-center gap-1 font-semibold text-primary hover:underline">
        {t('pub.moreJobs')} {Icon.chevron}
      </Link>
    </div>
  )
  if (signedIn) return <AppShell title={t('pub.sharedTitle')} back width="narrow">{body}</AppShell>
  return <PublicFrame>{body}</PublicFrame>
}
