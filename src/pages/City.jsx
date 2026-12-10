import { Link, Navigate, useParams } from 'react-router-dom'
import mapDesktop from '../assets/map-desktop.webp'
import mapMobile from '../assets/map-mobile.webp'
import driverFleet from '../assets/driver-fleet.webp'
import driverPersonal from '../assets/driver-personal.webp'
import driverTruck from '../assets/driver-truck.webp'
import driverVan from '../assets/driver-van.webp'
import { Arrow, Button, Check, ProofTile, Red } from '../components/ui'
import { CityLeadCard, TermsCard, TodayCard } from '../components/cards'
import { Num, PageHero, Section, SectionHead } from '../components/page'
import { ALL_CITIES, ASK, LAUNCH_CITIES, citySlug, cityFromSlug, isPlanned } from '../data/site'

/** Copy for each city depends only on its stage: first city, launching next, or planned. */
function info(c) {
  if (c === 'Rewa') return {
    stage: 'first', pill: 'Rewa · first city', status: 'Launching first',
    title: <>Drivers in Rewa. <br className="hidden md:block" />We start here first.</>,
    sub: "Rewa is Vahanza's first city. Request a driver for your car, van, bus or truck, and our Rewa team calls you back.",
    ask: 'Request a driver in Rewa', note: 'Free to request. Our team calls you back.', band: 'Need a driver in Rewa?',
    svc: 'At launch', step3: 'Our team calls to confirm the details, then your driver reaches you in Rewa.',
    status_note: 'Requests are open. No customer reviews yet, because Rewa goes live first.',
  }
  if (!isPlanned(c)) return {
    stage: 'next', pill: `${c} · launching next`, status: 'Launching next',
    title: <>Vahanza is coming <br className="hidden md:block" />to {c} next.</>,
    sub: `We open in Rewa first, then ${c}. Send a request now and our team calls you when drivers are ready in ${c}.`,
    ask: `Request a driver in ${c}`, note: `Free to request. We call you when ${c} opens.`, band: `Be first in line in ${c}.`,
    svc: 'At launch', step3: `When ${c} opens, our team calls to confirm the details, then your driver reaches you.`,
    status_note: `Requests are open. We call you when ${c} goes live.`,
  }
  return {
    stage: 'planned', pill: `${c} · planned`, status: 'Planned',
    title: <>Vahanza in {c}? <br className="hidden md:block" />It is on our list.</>,
    sub: `We start in Madhya Pradesh first. ${c} is planned next. Tell us you need drivers here, so we know where to open.`,
    ask: `Request Vahanza in ${c}`, note: 'Free. No payment, no account.', band: `Want Vahanza in ${c}?`,
    svc: 'Planned', step3: `We call you when Vahanza opens in ${c} and confirm your driver.`,
    status_note: `Every request from ${c} is counted when we plan new cities.`,
  }
}

function StageTag({ i }) {
  const cls = { first: 'bg-brand text-white', next: 'border border-blush bg-tint text-brand', planned: 'border border-line bg-soft text-muted' }[i.stage]
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${cls}`}>{i.status}</span>
}

function StatusCard({ c, i }) {
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-[12px] font-semibold tracking-[1.2px] text-muted">CITY STATUS</p><p className="text-[22px] font-bold tracking-[-0.4px]">{c}</p></div>
        <StageTag i={i} />
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="px-2.5 pb-1 text-[12px] text-muted">Launch order · Madhya Pradesh</p>
        {LAUNCH_CITIES.map((cc, k) => {
          const here = cc === c
          const dot = k === 0 ? 'border-brand bg-brand text-white' : here ? 'border-ink bg-ink text-white' : 'border-line bg-white text-muted'
          return (
            <Link key={cc} to={`/cities/${citySlug(cc)}`} className={`flex items-center gap-2.5 rounded-[10px] px-2.5 py-[7px] ${here ? 'bg-tint' : 'hover:bg-soft'}`}>
              <span className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${dot}`}>{k + 1}</span>
              <span className={`flex-1 text-[14px] ${here ? 'font-semibold' : 'font-medium'}`}>{cc}</span>
              <span className="text-[12px] text-muted">{k === 0 ? 'First city' : 'Next'}</span>
            </Link>
          )
        })}
        {i.stage === 'planned' && (
          <div className="mt-1.5 flex items-center gap-2.5 border-t border-line px-2.5 pt-2.5">
            <span className="size-[22px] shrink-0 rounded-full border-2 border-dashed border-inv-muted" />
            <span className="flex-1 text-[14px] font-semibold">{c}</span><span className="text-[12px] text-muted">Planned</span>
          </div>
        )}
      </div>
      <p className="rounded-[10px] bg-soft px-3 py-2.5 text-[13px] text-muted">{i.status_note}</p>
    </div>
  )
}

const SERVICES = [['fleet', 'Fleet Drivers', 'Monthly contract', driverFleet], ['personal', 'Personal Drivers', 'By the hour or day', driverPersonal],
  ['truck', 'Truck & Trailer Drivers', 'Monthly or yearly', driverTruck], ['bus', 'Bus & Van Drivers', 'Route contract', driverVan]]

export default function City() {
  const { slug } = useParams()
  const c = cityFromSlug(slug)
  if (!c) return <Navigate to="/cities/rewa" replace />
  const i = info(c)

  return (
    <>
      <PageHero center trail={[['Cities', '/cities/rewa'], [c]]} pill={i.pill} title={i.title} sub={i.sub} side={<StatusCard c={c} i={i} />}>
        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:flex-wrap md:items-center md:gap-4">
          <Button to={ASK} className="md:whitespace-nowrap">{i.ask}</Button><p className="text-[14px] text-muted">{i.note}</p>
        </div>
      </PageHero>

      {i.stage === 'planned' ? (
        <Section>
          <SectionHead over="WHAT HAPPENS NEXT" title={<>How your request <Red>brings us to {c}.</Red></>} />
          <div className="grid gap-3.5 md:grid-cols-3 md:gap-6">
            {[['Tell us what you need', `Your vehicle, how many drivers and for how long in ${c}.`],
              ['We count every request', `Requests from ${c} help us decide where to open next.`],
              ['We call you when we open', 'No payment and no account. We only call you when drivers are ready.']].map(([t, d], k) => (
              <div key={t} className="flex flex-col gap-2.5 rounded-[20px] border border-line p-[22px] md:p-7">
                <Num n={k + 1} /><h3 className="text-[20px] font-semibold">{t}</h3><p className="text-[15px] leading-normal text-muted">{d}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : (
        <Section>
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:gap-16">
            <div className="flex min-w-0 flex-col gap-[18px] lg:flex-[1_1_460px]">
              <SectionHead over={`YOUR ${c.toUpperCase()} TEAM`} title={<>People in {c} <Red>look after your driver.</Red></>} />
              <ul className="flex flex-col gap-3 text-[15px] leading-normal md:text-[17px]">
                {[`A local team for ${c}, not a call centre far away`, `Drivers from ${c} and nearby areas`, 'One person to call after your driver starts'].map((t) => (
                  <li key={t} className="flex items-start gap-3"><Check /><span>{t}</span></li>
                ))}
              </ul>
            </div>
            <div className="dots-dark flex h-[300px] min-w-0 items-center justify-center rounded-[20px] px-6 md:h-[360px] lg:flex-[1_1_420px]"><CityLeadCard city={c} /></div>
          </div>
        </Section>
      )}

      <Section tone="tint">
        <SectionHead over="SERVICES" title={i.stage === 'planned' ? <>What we plan <Red>for {c}.</Red></> : <>Drivers you can book <Red>in {c}.</Red></>} />
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {SERVICES.map(([id, t, line, img]) => (
            <Link key={id} to={`/services#${id}`} className="flex min-w-0 flex-col gap-3">
              <img src={img} alt={`A Vahanza driver with a ${t.replace(' Drivers', '').toLowerCase()} vehicle`} loading="lazy" className="h-[160px] w-full rounded-2xl object-cover object-[50%_25%] sm:h-[200px] md:h-[240px]" />
              <div className="flex flex-col items-start gap-2 md:flex-row md:justify-between">
                <div><h3 className="text-[16px] font-semibold md:text-[19px]">{t}</h3><p className="text-[13px] text-muted md:text-[14px]">{line}</p></div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold text-white ${i.stage === 'planned' ? 'bg-ink' : 'bg-brand'}`}>{i.svc}</span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead over="HOW IT WORKS" title="Three steps to your driver."
          right={<Link to="/how-it-works" className="flex items-center gap-1.5 text-[16px] font-semibold text-brand">See the full steps <Arrow /></Link>} />
        <div className="grid gap-3.5 md:grid-cols-3 md:gap-6">
          {[['Choose your service', 'Pick a driver for a car, van, bus, truck or trailer, for your business or your family.'],
            ['Pick on demand or a fixed plan', 'Book by the hour, day or trip, or set up a monthly or yearly driver.'],
            ['We call you, your driver arrives', i.step3]].map(([t, d], k) => (
            <div key={t} className="flex flex-col gap-2.5 rounded-[20px] border border-line p-[22px] md:p-7">
              <p className="text-[12px] font-semibold tracking-[1.2px] text-brand">STEP {k + 1}</p>
              <h3 className="text-[20px] font-semibold">{t}</h3><p className="text-[15px] leading-normal text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {i.stage !== 'planned' && (
        <Section tone="ink">
          <SectionHead dark over="IF SOMETHING GOES WRONG" title={`What we commit to in ${c}.`} />
          <div className="grid gap-8 md:grid-cols-2 md:gap-6">
            <ProofTile card={<TodayCard title={`Today · ${c}`} note={false} />} title="A replacement the same working day" body={`If your driver in ${c} is absent, we send a trained replacement that working day.`} />
            <ProofTile card={<TermsCard />} title="Terms agreed in writing, up front" body="Hours, pay and replacement are written down before the driver starts." />
          </div>
        </Section>
      )}

      <Section>
        <SectionHead center title={<>Where Vahanza <Red>is starting</Red></>} sub="Beginning in Madhya Pradesh, then major cities across India." />
        <picture>
          <source media="(min-width: 768px)" srcSet={mapDesktop} />
          <img src={mapMobile} width="652" height="846" alt="Map of Vahanza launch cities across India" loading="lazy" className="block w-full rounded-2xl border border-line md:rounded-[24px]" />
        </picture>
        <div className="flex flex-col gap-2.5 md:items-center">
          <p className="text-[12px] font-semibold tracking-[1.2px] text-muted">OTHER CITIES</p>
          <div className="flex flex-wrap gap-2 md:justify-center">
            {ALL_CITIES.map((cc) => {
              const here = cc === c
              return (
                <Link key={cc} to={`/cities/${citySlug(cc)}`} aria-current={here ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[14px] font-medium md:px-[18px] md:py-3 md:text-[15px] ${here ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}`}>
                  <span className={`size-[9px] rounded-full ${isPlanned(cc) ? 'border-2 border-inv-muted' : 'bg-brand'}`} />{cc}
                </Link>
              )
            })}
          </div>
        </div>
      </Section>

      <section className="page-x pb-12 md:pb-24">
        <div className="wrap flex flex-col items-start gap-3.5 rounded-[20px] bg-tint p-6 md:flex-row md:items-center md:justify-between md:px-12 md:py-10">
          <div className="flex flex-col gap-2">
            <p className="text-[26px] font-bold tracking-[-0.6px] md:text-[32px]">{i.band}</p>
            <p className="text-[15px] text-muted md:text-[16px]">{i.note}</p>
          </div>
          <Button to={ASK} className="md:whitespace-nowrap">{i.ask}</Button>
        </div>
      </section>
    </>
  )
}
