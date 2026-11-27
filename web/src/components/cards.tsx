/**
 * Driver card (what owners see) and job card (what drivers see).
 * Lists show a short card: who, can they start, vehicles, money, contact.
 * Everything else is one tap away in the "full details" dialog, so the list stays scannable.
 * `full` renders every detail inline (setup preview, profile, dialog body).
 */
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AREA, COVERAGE, districtName, FACILITIES, label, LANGS, PAY, PAY_UNIT, placeName, rupees, TIMINGS, VEHICLES, WHEELED, WORK, WORK_TYPES } from '../lib/catalog'
import type { DriverDetails, FleetGroup, MechanicDetails, Post } from '../lib/api'
import { VehicleArt } from './form'
import { Avatar } from './photo'
import { Badge, Dialog, Icon } from './ui'
import { FastReplyBadge, JobsDoneBadge } from './work'
import { DriverHistory, HistoryLine } from './history'
import { PremiumBadge, TickBadge, TickDot, tickOf } from './rewards'
import type { Tick } from '../lib/api'

export function VerifiedBadge({ verified }: { verified: boolean }) {
  const { t } = useTranslation()
  return verified
    ? <Badge tone="success" icon={Icon.verified}>{t('badge.verified')}</Badge>
    : <Badge tone="neutral">{t('badge.notVerified')}</Badge>
}

/** "★ 4.3 (12)", or "★ New" when nobody has rated yet. */
export function RatingBadge({ avg, count }: { avg?: number | null; count?: number | null }) {
  const { t } = useTranslation()
  const star = <span className="text-[0.95em] text-action [&>svg]:size-[1.05em]">{Icon.star}</span>
  if (!count || avg == null) return <span className="inline-flex items-center gap-1 text-xs font-medium text-text-2">{star}{t('card.newRating')}</span>
  return <span className="inline-flex items-center gap-1 text-xs font-semibold">{star}{avg.toFixed(1)}<span className="font-normal text-text-2">({count})</span></span>
}

const Tag = ({ children, strong }: { children: ReactNode; strong?: boolean }) =>
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 ring-1 ring-inset ${strong ? 'bg-primary-soft font-semibold text-primary ring-primary/20' : 'bg-surface-2 text-text ring-border'}`}>{children}</span>

/** One fact with a quiet icon: place, distance, experience. */
const Fact = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-text-2 [&>svg]:size-icon-sm [&>svg]:shrink-0 [&>svg]:text-text-3">{icon}<span className="truncate">{children}</span></span>
)

/** The money line: the number readers compare, on a soft panel. */
function Money({ prefix, amount, negotiable }: { prefix: string; amount: number; negotiable?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="mt-3 flex items-center justify-between gap-2 rounded-md bg-action-soft px-3 py-2.5 ring-1 ring-inset ring-action/15">
      <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-warning">{prefix}</span>
        <span className="font-display text-2xl font-bold leading-none text-text">{rupees(amount)}</span>
        <span className="text-xs text-text-2">{t('card.perMonthSavings')}</span>
      </p>
      {negotiable && <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-xs font-semibold text-success ring-1 ring-inset ring-success/25">{t('card.negotiable')}</span>}
    </div>
  )
}

/** Who: photo (with a tick when verified), name, the most useful line, then badges. */
function CardHead({ photo, name, meta, verified, tick, premium, rating, extra, menu, status }: {
  photo?: string | null; name: string; meta: ReactNode; verified: boolean; tick?: Tick | null; premium?: boolean; rating?: ReactNode; extra?: ReactNode; menu?: ReactNode; status?: ReactNode
}) {
  const tk = tickOf(tick, verified)
  return (
    <div className="flex items-start gap-3">
      <span className="relative shrink-0">
        <Avatar url={photo} name={name} size={48} />
        <TickDot tick={tk} className="absolute -bottom-0.5 -right-0.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-lg font-bold leading-snug">{name}</p>
        {status && <div className="mt-0.5">{status}</div>}
        <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">{meta}</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <TickBadge tick={tk} />
          <PremiumBadge on={premium} />
          {rating}
          {extra}
        </div>
      </div>
      {menu}
    </div>
  )
}


// ---------------------------------------------------------------- compact list card pieces
/** Facts in ONE line, separated by dots; whatever doesn't fit is cut (the full card has everything). */
function FactLine({ items, className = '' }: { items: ReactNode[]; className?: string }) {
  const xs = items.filter(Boolean)
  return (
    <p className={`flex min-w-0 items-center gap-x-1.5 overflow-hidden whitespace-nowrap text-sm text-text-2 [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] ${className}`}>
      {xs.map((x, i) => <span key={i} className="inline-flex shrink-0 items-center gap-1 [&>svg]:size-3.5">{i > 0 && <span aria-hidden className="text-text-3">·</span>}{x}</span>)}
    </p>
  )
}

/** List card top: photo with tick, name (+ Premium crown), one line of facts, menu. */
function CompactHead({ photo, name, verified, tick, premium, facts, menu, status }: {
  photo?: string | null; name: string; verified: boolean; tick?: Tick | null; premium?: boolean; facts: ReactNode[]; menu?: ReactNode; status?: ReactNode
}) {
  const { t } = useTranslation()
  const tk = tickOf(tick, verified)
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative shrink-0">
        <Avatar url={photo} name={name} size={42} />
        <TickDot tick={tk} size={16} className="absolute -bottom-0.5 -right-0.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-display text-lg font-bold leading-snug">{name}</span>
          {premium && <span className="premium-fill grid size-5 shrink-0 place-items-center rounded-full [&>svg]:size-3" title={t('rw.premium')} aria-label={t('rw.premium')}>{Icon.crown}</span>}
          {status && <span className="ml-auto shrink-0">{status}</span>}
        </p>
        <FactLine items={[
          ...facts,
          tk ? <span className={`font-semibold ${tk === 'blue' ? 'text-[var(--tick-blue)]' : tk === 'gold' ? 'text-[var(--tick-gold-solid)]' : tk === 'black' ? 'text-text' : 'text-text-2'}`}>{t(`tick.short.${tk}`)}</span> : null,
        ]} />
      </div>
      {menu}
    </div>
  )
}

/** The panel every list card has: what (vehicle) on the left, the money on the right. */
function WhatAndMoney({ left, label: moneyLabel, amount, negotiable }: { left: ReactNode; label: string; amount?: number | null; negotiable?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="mt-2.5 flex items-stretch overflow-hidden rounded-md ring-1 ring-inset ring-border">
      <div className="flex min-w-0 flex-1 items-center gap-2 bg-surface-2 px-2.5 py-2">{left}</div>
      {amount != null && (
        <div className="flex shrink-0 flex-col items-end justify-center bg-action-soft px-3 py-1.5 text-right">
          <span className="text-xs font-medium leading-none text-warning">{moneyLabel}</span>
          <span className="font-display text-xl font-bold leading-tight">{rupees(amount)}</span>
          {negotiable && <span className="text-xs font-semibold leading-none text-success">{t('card.negShort')}</span>}
        </div>
      )}
    </div>
  )
}

function InfoLine({ items, onDetails }: { items: ReactNode[]; onDetails: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="mt-2 flex items-center gap-2">
      <FactLine items={items} className="flex-1" />
      <button type="button" onClick={onDetails} className="press -my-2 inline-flex min-h-ctl-sm shrink-0 items-center gap-0.5 rounded-sm px-1 text-sm font-semibold text-primary [&>svg]:size-3.5">
        {t('card.detailsShort')}{Icon.chevron}
      </button>
    </div>
  )
}

function DetailsLink({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button type="button" onClick={onClick} className="press group mt-2 inline-flex min-h-ctl-sm items-center gap-1 self-start rounded-sm text-sm font-semibold text-primary">
      {t('card.details')}<span className="text-[0.9em] transition-transform group-hover:translate-x-0.5">{Icon.chevron}</span>
    </button>
  )
}

const cardBox = (highlight: boolean, premium?: boolean) => `card-lift flex h-full flex-col rounded-lg border bg-surface p-card shadow-sm ${highlight ? 'border-action/60 ring-1 ring-action/30' : premium ? 'border-action/45' : 'border-border'}`

// ---------------------------------------------------------------- driver
export interface DriverCardData {
  name: string
  photo_url?: string | null
  place: string
  verified: boolean
  tick?: Tick | null
  premium?: boolean
  distance_km?: number | null
  rating_avg?: number | null
  rating_count?: number | null
  /** brought friends: "Top" for a few days */
  top?: boolean
  /** confirmed jobs through the app */
  jobs_done?: number
  d: DriverDetails
  /** logged-in owners: the driver's id (full details load the work history) */
  id?: string
  /** work history counts ("✓ 3 owners confirmed") */
  history?: { count: number; confirmed: number; rehire: number }
  /** no-login list: the latest job only, the rest after login */
  lastWork?: { firm: string | null; district: string | null; vehicle: string; confirmed: boolean } | null
  onLoginForMore?: () => void
}

export function DriverCard({ data, self, actions, menu, full, onOpen }: { data: DriverCardData; self?: boolean; actions?: ReactNode; menu?: ReactNode; full?: boolean; onOpen?: () => void }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const lang = i18n.language
  const d = data.d
  const showAll = full || self
  const now = d.available_from === 'now'
  const vehicles = d.vehicles.map((v) => label(VEHICLES, v as never, lang)).join(', ')
  const meta = <>
    {data.place && <Fact icon={Icon.pin}>{data.place}{data.distance_km != null ? ` · ${t('card.km', { n: data.distance_km })}` : ''}</Fact>}
    {d.experience_years != null && <Fact icon={Icon.award}>{t('card.exp', { n: d.experience_years })}</Fact>}
  </>
  const status = d.available_from
    ? <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${now ? 'text-success' : 'text-text-2'}`}>{now ? <span className="live-dot" /> : <span className="[&>svg]:size-icon-sm">{Icon.clock}</span>}{t(`card.when.${d.available_from}`)}</span>
    : undefined
  if (!showAll) {
    const openFull = () => { setOpen(true); onOpen?.() }
    const wheeled = d.max_wheels && d.vehicles.some((v) => WHEELED.includes(v as never))
    return (
      <article className={cardBox(false, data.premium)}>
        <CompactHead photo={data.photo_url} name={data.name || t('setup.yourName')} verified={data.verified} tick={data.tick} premium={data.premium} menu={menu}
          facts={[
            d.available_from ? <span className={now ? 'font-semibold text-success' : ''}>{now && <span className="live-dot mr-1 inline-block" />}{t(`card.when.${d.available_from}`)}</span> : null,
            data.place ? <>{data.place}{data.distance_km != null ? ` ${t('card.km', { n: data.distance_km })}` : ''}</> : null,
            d.experience_years != null ? t('card.exp', { n: d.experience_years }) : null,
            data.rating_count && data.rating_avg != null ? <span className="font-semibold text-text"><span className="text-action">★</span> {data.rating_avg.toFixed(1)}</span> : null,
            data.top ? <span className="font-semibold text-warning">{t('card.top')}</span> : null,
            data.jobs_done ? t('work.jobsDone', { n: data.jobs_done }) : null,
          ]} />
        <WhatAndMoney label={t('card.wantsShort')} amount={d.savings_wanted} negotiable={d.savings_negotiable}
          left={<>
            <span className="flex shrink-0 -space-x-2">{d.vehicles.slice(0, 2).map((v) => <span key={v} className="grid h-7 w-10 place-items-center rounded-md bg-surface shadow-xs ring-1 ring-border"><VehicleArt kind={v} className="h-4 w-7" /></span>)}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{vehicles || '—'}</span>
              {wheeled ? <span className="block truncate text-xs text-text-2">{t('card.wheelsMax', { n: d.max_wheels })}</span> : null}
            </span>
          </>} />
        <InfoLine onDetails={openFull} items={[
          data.history && data.history.confirmed ? <span className="font-semibold text-success">✓ {t('hist.lineConfirmed', { count: data.history.confirmed, n: data.history.confirmed })}</span> : null,
          d.licence_type ? <span className="font-semibold text-primary">{d.licence_type}</span> : null,
          d.languages.length ? d.languages.map((k) => label(LANGS, k, lang)).join(', ') : null,
          data.lastWork ? <>{t('hist.lastWork')}: {data.lastWork.firm || t('hist.anOwner')}</> : null,
        ]} />
        {data.onLoginForMore && data.lastWork && <button type="button" onClick={data.onLoginForMore} className="mt-1 self-start text-xs font-semibold text-primary underline underline-offset-2">{t('hist.loginForMore')}</button>}
        {actions && <div className="mt-auto">{actions}</div>}
        <Dialog open={open} onClose={() => setOpen(false)} title={t('card.details')} size="lg" footer={actions}>
          <DriverCard data={data} full menu={undefined} />
        </Dialog>
      </article>
    )
  }
  const body = (
    <>
      <CardHead photo={data.photo_url} name={data.name || t('setup.yourName')} meta={meta} verified={data.verified} tick={data.tick} premium={data.premium} menu={menu} status={status}
        rating={<RatingBadge avg={data.rating_avg} count={data.rating_count} />}
        extra={<>{data.top && <Badge tone="action" icon={Icon.sparkle}>{t('card.top')}</Badge>}<JobsDoneBadge n={data.jobs_done} /></>} />
      {d.vehicles.length > 0 && (
        <div className="mt-3 flex items-center gap-3 rounded-md bg-surface-2 px-3 py-2 ring-1 ring-inset ring-border">
          <span className="flex -space-x-1.5">{d.vehicles.slice(0, 3).map((v) => <span key={v} className="grid h-8 w-11 place-items-center rounded-md bg-surface shadow-xs ring-1 ring-border"><VehicleArt kind={v} className="h-5 w-8" /></span>)}</span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{vehicles}</span>
          {d.max_wheels && d.vehicles.some((v) => WHEELED.includes(v as never)) && <span className="shrink-0 text-xs font-medium text-text-2">{t('card.wheelsMax', { n: d.max_wheels })}</span>}
        </div>
      )}
      {data.history && <HistoryLine s={data.history} className="mt-3" />}
      {data.lastWork && (
        <div className="mt-3 rounded-md border border-border px-3 py-2 text-sm">
          <p className="flex flex-wrap items-center gap-x-1.5">
            <span className="text-text-2">{t('hist.lastWork')}:</span>
            <span className="font-semibold">{data.lastWork.firm || t('hist.anOwner')}{data.lastWork.district ? `, ${districtName(data.lastWork.district, lang)}` : ''}</span>
            {data.lastWork.confirmed && <span className="inline-flex items-center gap-0.5 font-semibold text-success [&>svg]:size-icon-sm">{Icon.verified}{t('hist.status.confirmedShort')}</span>}
          </p>
          {data.onLoginForMore && <button type="button" onClick={data.onLoginForMore} className="mt-1 font-semibold text-primary underline underline-offset-2">{t('hist.loginForMore')}</button>}
        </div>
      )}
      {d.savings_wanted != null && <Money prefix={t('card.wants')} amount={d.savings_wanted} negotiable={d.savings_negotiable} />}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {d.licence_type && <Tag strong>{t('card.licence')}: {d.licence_type}</Tag>}
        {d.languages.length > 0 && <Tag>{d.languages.map((k) => label(LANGS, k, lang)).join(', ')}</Tag>}
        {showAll && d.area && <Tag>{label(AREA, d.area, lang)}</Tag>}
        {showAll && d.work_type && <Tag>{label(WORK, d.work_type, lang)}</Tag>}
      </div>
      {showAll && d.pay_prefs.length > 0 && <p className="mt-2 text-sm text-text-2">{t('card.prefers')}: <span className="text-text">{d.pay_prefs.map((k) => label(PAY, k as never, lang)).join(', ')}</span></p>}
      {full && !self && data.id && <DriverHistory driverId={data.id} />}
      {self && <p className="mt-3 flex items-center gap-1.5 text-sm text-text-2">{Icon.shield}{t('card.numberHidden')}</p>}
    </>
  )
  return (
    <article className={full && !self ? 'flex flex-col' : cardBox(!!self, data.premium)}>
      {body}
      {!showAll && <DetailsLink onClick={() => { setOpen(true); onOpen?.() }} />}
      {actions && <div className="mt-auto pt-1">{actions}</div>}
      {!showAll && (
        <Dialog open={open} onClose={() => setOpen(false)} title={t('card.details')} size="lg" footer={actions}>
          <DriverCard data={data} full menu={undefined} />
        </Dialog>
      )}
    </article>
  )
}

// ---------------------------------------------------------------- fleet
export function fleetTitle(g: FleetGroup, lang: string, t: (k: string, o?: Record<string, unknown>) => string) {
  const name = label(VEHICLES, g.vehicle_type as never, lang)
  return `${g.vehicle_count} ${name}${g.wheels ? ` · ${t('wheels', { n: g.wheels })}` : ''}`
}

export function FleetRow({ g, onRemove, onEdit }: { g: FleetGroup; onRemove?: () => void; onEdit?: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const bases = g.base_cities.length ? t('fleet.from', { cities: g.base_cities.map((c) => placeName(c, lang)).join(', ') }) : t('fleet.noCity')
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2.5 shadow-sm">
      <span className="grid h-12 w-16 shrink-0 place-items-center rounded-md bg-surface-2 ring-1 ring-inset ring-border"><VehicleArt kind={g.vehicle_type} className="h-8 w-12" /></span>
      <button type="button" className="min-w-0 flex-1 text-left disabled:cursor-default" onClick={onEdit} disabled={!onEdit}>
        <strong className="block font-semibold">{fleetTitle(g, lang, t)}</strong>
        <span className="block truncate text-sm text-text-2">{bases}</span>
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={t('remove')} className="press grid size-ctl-md place-items-center rounded-full text-text-2 hover:bg-error-soft hover:text-error">{Icon.close}</button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- job / post
export interface JobCardData {
  title: string                 // owner or business name
  photo_url?: string | null
  place: string
  verified: boolean
  tick?: Tick | null
  premium?: boolean
  distance_km?: number | null
  rating_avg?: number | null
  rating_count?: number | null
  /** owner: confirmed hires through the app, and the "replies fast" badge */
  jobsDone?: number
  fastReply?: boolean
  post: Post
}

const STATUS_TONE: Record<string, 'success' | 'warning' | 'neutral' | 'primary'> = {
  live: 'success', under_check: 'warning', paused: 'neutral', filled: 'primary', closed: 'neutral',
}

export function PostStatus({ status }: { status: string }) {
  const { t } = useTranslation()
  return <Badge tone={STATUS_TONE[status] || 'neutral'}>{t(`post.status.${status}`)}</Badge>
}

export function JobCard({ data, status, actions, self, menu, full, onOpen }: { data: JobCardData; status?: boolean; actions?: ReactNode; self?: boolean; menu?: ReactNode; full?: boolean; onOpen?: () => void }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const lang = i18n.language
  const p = data.post
  const showAll = full || self
  const total = p.groups.reduce((s, g) => s + g.drivers_needed, 0)
  const pay = Object.entries(p.pay_mix || {}).map(([k, v]) => PAY_UNIT[k]?.fmt(v, lang)).filter(Boolean).join(' + ')
  const cities = p.base_cities.map((c) => placeName(c, lang)).join(', ')
  const meta = data.place ? <Fact icon={Icon.pin}>{data.place}{data.distance_km != null ? ` · ${t('card.km', { n: data.distance_km })}` : ''}</Fact> : null
  const groups = showAll ? p.groups : p.groups.slice(0, 2)
  if (!showAll) {
    const openFull = () => { setOpen(true); onOpen?.() }
    const g0 = p.groups[0]
    return (
      <article className={cardBox(false, data.premium)}>
        <CompactHead photo={data.photo_url} name={data.title} verified={data.verified} tick={data.tick} premium={data.premium} menu={menu}
          status={status ? <PostStatus status={p.status} /> : undefined}
          facts={[
            data.place ? <>{data.place}{data.distance_km != null ? ` ${t('card.km', { n: data.distance_km })}` : ''}</> : null,
            <RatingBadge avg={data.rating_avg} count={data.rating_count} />,
            data.fastReply ? <span className="font-semibold text-primary">{t('work.fastReply')}</span> : null,
            data.jobsDone ? t('work.jobsDone', { n: data.jobsDone }) : null,
          ]} />
        <WhatAndMoney label={t('card.savingsShort')} amount={p.savings_monthly} negotiable={p.savings_negotiable}
          left={g0 ? <>
            <span className="grid h-8 w-11 shrink-0 place-items-center rounded-md bg-surface shadow-xs ring-1 ring-border"><VehicleArt kind={g0.vehicle_type} className="h-5 w-8" /></span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{label(VEHICLES, g0.vehicle_type as never, lang)}{g0.wheels ? <span className="font-normal text-text-2"> · {t('wheels', { n: g0.wheels })}</span> : ''}</span>
              <span className="block truncate text-xs font-semibold text-primary">{t('post.needN', { n: p.groups.length > 1 ? total : g0.drivers_needed })}{p.groups.length > 1 ? <span className="font-normal text-text-2"> · {t('card.moreVehicles', { n: p.groups.length - 1 })}</span> : null}</span>
            </span>
          </> : null} />
        <InfoLine onDetails={openFull} items={[
          p.licence_type ? <span className="font-semibold text-primary">{p.licence_type}</span> : null,
          cities ? t('fleet.from', { cities }) : null,
          p.coverage ? label(COVERAGE, p.coverage, lang) : null,
          p.facilities.length ? <span className="text-success">✓ {t('post.facilitiesN', { n: p.facilities.length })}</span> : null,
        ]} />
        {actions && <div className="mt-auto">{actions}</div>}
        <Dialog open={open} onClose={() => setOpen(false)} title={t('card.details')} size="lg" footer={actions}>
          <JobCard data={data} full status={status} />
        </Dialog>
      </article>
    )
  }
  return (
    <article className={full && !self ? 'flex flex-col' : cardBox(!!self && !status, data.premium)}>
      {self && status ? (
        // the owner's own post: no need to repeat their own name / photo
        <div className="flex items-center gap-2">
          <PostStatus status={p.status} />
          {menu}
        </div>
      ) : (
        <CardHead photo={data.photo_url} name={data.title} meta={meta} verified={data.verified} tick={data.tick} premium={data.premium} menu={menu}
          rating={!self ? <RatingBadge avg={data.rating_avg} count={data.rating_count} /> : undefined}
          extra={status ? <PostStatus status={p.status} /> : (data.jobsDone || data.fastReply) ? <><FastReplyBadge on={data.fastReply} /><JobsDoneBadge n={data.jobsDone} /></> : undefined} />
      )}
      <ul className="mt-3 flex flex-col gap-1.5">
        {groups.map((g) => (
          <li key={g.fleet_group_id} className="flex items-center gap-3 rounded-md bg-surface-2 py-1.5 pl-1.5 pr-3 ring-1 ring-inset ring-border">
            <span className="grid h-8 w-11 shrink-0 place-items-center rounded-md bg-surface shadow-xs ring-1 ring-border"><VehicleArt kind={g.vehicle_type} className="h-5 w-8" /></span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label(VEHICLES, g.vehicle_type as never, lang)}{g.wheels ? <span className="font-normal text-text-2"> · {t('wheels', { n: g.wheels })}</span> : ''}</span>
            <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{t('post.needN', { n: g.drivers_needed })}</span>
          </li>
        ))}
        {!showAll && p.groups.length > 2 && <li className="px-1 text-sm text-text-2">+{p.groups.length - 2} · {t('post.totalN', { n: total })}</li>}
      </ul>
      <Money prefix={t('post.savings')} amount={p.savings_monthly} negotiable={p.savings_negotiable} />
      {showAll && pay && <p className="mt-1 text-sm text-text-2">{t('post.pay')}: <span className="text-text">{pay}</span></p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {p.licence_type && <Tag strong>{t('card.licence')}: {p.licence_type}</Tag>}
        {cities && <Tag>{t('fleet.from', { cities })}</Tag>}
        {p.coverage && <Tag>{label(COVERAGE, p.coverage, lang)}</Tag>}
        {showAll && p.groups.length > 1 && <Tag strong>{t('post.totalN', { n: total })}</Tag>}
        {showAll && !!p.min_experience && <Tag>{t('post.minExp', { n: p.min_experience })}</Tag>}
        {showAll && p.work_type && <Tag>{label(WORK, p.work_type, lang)}</Tag>}
        {!showAll && p.facilities.length > 0 && <Badge tone="success" icon={Icon.check}>{t('post.facilitiesN', { n: p.facilities.length })}</Badge>}
      </div>
      {showAll && p.facilities.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">{p.facilities.map((f) => <Badge key={f} tone="success" icon={Icon.check}>{label(FACILITIES, f, lang)}</Badge>)}</div>
      )}
      {!showAll && <DetailsLink onClick={() => { setOpen(true); onOpen?.() }} />}
      {actions && <div className="mt-auto pt-1">{actions}</div>}
      {!showAll && (
        <Dialog open={open} onClose={() => setOpen(false)} title={t('card.details')} size="lg" footer={actions}>
          <JobCard data={data} full status={status} />
        </Dialog>
      )}
    </article>
  )
}

// ---------------------------------------------------------------- mechanic (मिस्त्री)
export interface MechanicCardData {
  id?: string
  name: string
  /** shop name: the card title when there is one */
  business_name?: string | null
  photo_url?: string | null
  place: string
  landmark?: string | null
  verified: boolean
  rating_avg?: number | null
  rating_count?: number | null
  distance_km?: number | null
  /** listed shops are open; shown as a green dot */
  open?: boolean
  m: MechanicDetails
}

/** Mechanic card (what owners / drivers see). No tick, Premium or money: name / shop, place, work, vehicles. */
export function MechanicCard({ data, self, actions, menu, full, onOpen }: { data: MechanicCardData; self?: boolean; actions?: ReactNode; menu?: ReactNode; full?: boolean; onOpen?: () => void }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const lang = i18n.language
  const m = data.m
  const title = data.business_name || data.name || t('mech.card.fallbackName')
  const person = data.business_name && data.name ? data.name : null
  const landmark = data.landmark ?? m.landmark
  const timing = m.timing ? label(TIMINGS, m.timing, lang) : null
  const works = m.work_types.map((k) => label(WORK_TYPES, k, lang))
  const vehicles = m.vehicles.map((v) => label(VEHICLES, v, lang)).join(', ')
  const placeKm = data.place ? <>{data.place}{data.distance_km != null ? ` · ${t('card.km', { n: data.distance_km })}` : ''}</> : null
  const openDot = data.open ? <span className="inline-flex items-center gap-1 font-semibold text-success"><span className="live-dot" />{t('mech.card.open')}</span> : null
  const vehicleIcons = (n: number, cls: string, art: string) => (
    <span className="flex shrink-0 -space-x-2">{m.vehicles.slice(0, n).map((v) => <span key={v} className={`grid place-items-center rounded-md bg-surface shadow-xs ring-1 ring-border ${cls}`}><VehicleArt kind={v} className={art} /></span>)}</span>
  )

  if (!(full || self)) {
    const openFull = () => { setOpen(true); onOpen?.() }
    return (
      <article className={cardBox(false)}>
        <div className="flex items-center gap-2.5">
          <span className="shrink-0"><Avatar url={data.photo_url} name={title} size={42} /></span>
          <div className="min-w-0 flex-1">
            <p className="flex min-w-0 items-center gap-1.5">
              <span className="truncate font-display text-lg font-bold leading-snug">{title}</span>
              {data.verified && <span className="shrink-0 text-success [&>svg]:size-icon-sm" title={t('badge.verified')} aria-label={t('badge.verified')}>{Icon.verified}</span>}
            </p>
            <FactLine items={[
              openDot,
              data.rating_count && data.rating_avg != null ? <span className="font-semibold text-text"><span className="text-action">★</span> {data.rating_avg.toFixed(1)}</span> : null,
              placeKm,
              m.on_road ? <span className="font-semibold text-primary">{t('mech.card.onRoadShort')}</span> : null,
              person,
            ]} />
          </div>
          {menu}
        </div>
        <div className="mt-2.5 space-y-2 rounded-md bg-surface-2 px-2.5 py-2 ring-1 ring-inset ring-border">
          {works.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {works.slice(0, 3).map((w) => <Tag key={w} strong>{w}</Tag>)}
              {works.length > 3 && <Tag>{t('mech.card.more', { n: works.length - 3 })}</Tag>}
            </div>
          )}
          {m.vehicles.length > 0 && (
            <div className="flex min-w-0 items-center gap-2">
              {vehicleIcons(2, 'h-7 w-10', 'h-4 w-7')}
              <span className="min-w-0 truncate text-sm font-semibold">{vehicles}</span>
            </div>
          )}
        </div>
        <InfoLine onDetails={openFull} items={[
          timing ? <span className="inline-flex items-center gap-1 [&>svg]:size-3.5">{Icon.clock}{timing}</span> : null,
          landmark ? <span className="inline-flex items-center gap-1 [&>svg]:size-3.5">{Icon.pin}{landmark}</span> : null,
        ]} />
        {actions && <div className="mt-auto">{actions}</div>}
        <Dialog open={open} onClose={() => setOpen(false)} title={t('card.details')} size="lg" footer={actions}>
          <MechanicCard data={data} full />
        </Dialog>
      </article>
    )
  }

  return (
    <article className={full && !self ? 'flex flex-col' : cardBox(!!self)}>
      <div className="flex items-start gap-3">
        <span className="shrink-0"><Avatar url={data.photo_url} name={title} size={48} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-bold leading-snug">{title}</p>
          {person && <p className="truncate text-sm text-text-2">{person}</p>}
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">
            {placeKm && <Fact icon={Icon.pin}>{placeKm}</Fact>}
            {openDot}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <VerifiedBadge verified={data.verified} />
            <RatingBadge avg={data.rating_avg} count={data.rating_count} />
          </div>
        </div>
        {menu}
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        {landmark && <div className="flex items-start gap-2"><dt className="sr-only">{t('mech.setup.landmark')}</dt><span className="mt-0.5 text-text-3 [&>svg]:size-icon-sm">{Icon.pin}</span><dd>{landmark}</dd></div>}
        {timing && <div className="flex items-start gap-2"><dt className="sr-only">{t('mech.card.timing')}</dt><span className="mt-0.5 text-text-3 [&>svg]:size-icon-sm">{Icon.clock}</span><dd>{timing}</dd></div>}
        {m.on_road && <div className="flex items-start gap-2"><dt className="sr-only">{t('mech.card.onRoadShort')}</dt><span className="mt-0.5 text-primary [&>svg]:size-icon-sm">{Icon.wrench}</span><dd className="font-semibold text-primary">{t('mech.card.onRoad')}</dd></div>}
      </dl>
      {works.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-sm font-semibold text-text-2">{t('mech.card.work')}</p>
          <div className="flex flex-wrap gap-1.5">{works.map((w) => <Tag key={w} strong>{w}</Tag>)}</div>
        </div>
      )}
      {m.vehicles.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-sm font-semibold text-text-2">{t('mech.card.vehicles')}</p>
          <div className="flex items-center gap-3 rounded-md bg-surface-2 px-3 py-2 ring-1 ring-inset ring-border">
            {vehicleIcons(3, 'h-8 w-11', 'h-5 w-8')}
            <span className="min-w-0 flex-1 text-sm font-semibold">{vehicles}</span>
          </div>
        </div>
      )}
      {self && <p className="mt-3 flex items-center gap-1.5 text-sm text-text-2">{Icon.shield}{t('card.numberHidden')}</p>}
      {actions && <div className="mt-auto pt-1">{actions}</div>}
    </article>
  )
}
