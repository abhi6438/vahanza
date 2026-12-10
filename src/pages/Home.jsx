import { useState } from 'react'
import { Link } from 'react-router-dom'
import team from '../assets/hero-team.webp'
import mapDesktop from '../assets/map-desktop.webp'
import mapMobile from '../assets/map-mobile.webp'
import driverFleet from '../assets/driver-fleet.webp'
import driverPersonal from '../assets/driver-personal.webp'
import driverTruck from '../assets/driver-truck.webp'
import driverVan from '../assets/driver-van.webp'
import { Arrow, Button, Check, H2, Overline, Pill, ProofTile, Red } from '../components/ui'
import { ContactCard, TermsCard, ReplaceCard, VerifiedCard, TodayCard, AgreementCard, ManagerCard } from '../components/cards'
import { StepTiles } from '../components/Phone'
import { ASK, LAUNCH_CITIES, citySlug } from '../data/site'
import Faq from '../components/Faq'

/* 1 · Hero — the claim */
function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-white page-x">
      <div className="dots-light absolute inset-0" aria-hidden="true" />
      <div className="hero-glow absolute -bottom-40 -left-40 size-[720px] rounded-full" aria-hidden="true" />
      <div className="wrap relative flex flex-col gap-6 lg:min-h-[706px] lg:flex-row lg:items-end">
        <div className="flex flex-col items-start gap-6 pt-10 lg:flex-[1_1_600px] lg:pt-16 lg:pb-[72px]">
          <Pill>For businesses and individuals</Pill>
          <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-1.5px] md:text-[56px]">Trusted drivers,<br className="hidden md:block" /> when you need them!</h1>
          <p className="max-w-[560px] text-[17px] leading-normal text-muted md:text-[22px]">Cars, vans, buses and trucks. One network for your business and your family.</p>
          <a href="#cities" className="inline-flex items-center gap-1.5 text-[17px] font-semibold text-brand">Request Vahanza in your city <Arrow /></a>
          <div className="flex flex-wrap gap-3">
            {['Android app', 'iOS app'].map((l) => (
              <span key={l} aria-disabled="true" title={`${l} coming soon`} className="inline-flex items-center gap-3 rounded-full bg-ink py-2.5 pr-6 pl-4 text-white">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" /><path d="M10.5 18.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                <span className="flex flex-col leading-none"><span className="text-[10px] font-semibold tracking-[1px] text-[#9e9e9e]">COMING SOON</span><span className="mt-1 text-[16px] font-semibold">{l}</span></span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <p className="w-full text-[12px] font-semibold tracking-[2px] text-muted md:w-auto">LAUNCHING IN</p>
            {LAUNCH_CITIES.map((c) => (
              <Link key={c} to={`/cities/${citySlug(c)}`} className="rounded-full border border-line bg-white px-3.5 py-2 text-[15px] font-medium md:px-[18px] md:py-2.5">{c}</Link>
            ))}
          </div>
        </div>
        <div className="flex justify-end lg:flex-[1_1_440px]"><img src={team} alt="The Vahanza team in red uniforms" width="1076" height="804" fetchPriority="high" className="block h-auto w-full max-w-[600px]" /></div>
      </div>
    </section>
  )
}

/* 2 · Services — fit: who are you? */
const AUDIENCES = {
  business: {
    label: 'For businesses', mode: 'Fixed plans', pitch: 'Monthly or yearly drivers for your fleet',
    headline: 'Keep every vehicle moving.',
    note: 'A dedicated driver on a fixed monthly or yearly plan. If a driver is absent, we send a replacement, so your work never stops.',
    benefits: ['One point of contact', 'Clear terms', 'Replacement support'],
    cta: 'Get a fleet quote', secondary: 'Talk to our team',
    tiles: [['Fleet Drivers', 'Monthly contract', driverFleet], ['Truck & Trailer Drivers', 'Monthly or yearly', driverTruck], ['Bus & Van Drivers', 'Route contract', driverVan]],
  },
  individual: {
    label: 'For individuals', mode: 'On demand', pitch: 'By the hour, day or trip',
    headline: 'A driver when you need one.',
    note: 'Book a driver for a few hours, a day or a single trip. Pay only for what you use. No contracts.',
    benefits: ['Pay only for what you use', 'No contracts', 'Outstation trips'],
    cta: 'Request a driver',
    tiles: [['Personal Drivers', 'By the hour or day', driverPersonal], ['Bus & Van Drivers', 'Family & tour trips', driverVan], ['Truck & Trailer Drivers', 'Single trip or haul', driverTruck]],
  },
}

function Services() {
  const [aud, setAud] = useState('business')
  const a = AUDIENCES[aud]
  return (
    <section id="services" className="page-x py-12 md:py-24">
      <div className="wrap flex flex-col gap-5 md:gap-7">
        <div className="flex flex-col gap-3.5"><Overline>OUR SERVICES</Overline><H2>Book trusted drivers.</H2>
          <p className="text-[16px] text-muted md:text-[18px]">Tell us who you are and we&apos;ll show you the right way to book.</p></div>
        <div className="flex flex-col gap-3 md:flex-row" role="group" aria-label="Who are you booking for?">
          {Object.entries(AUDIENCES).map(([id, x]) => {
            const on = id === aud
            return (
              <button key={id} aria-pressed={on} onClick={() => setAud(id)}
                className={`flex flex-1 items-center gap-3.5 rounded-2xl px-4 py-4 text-left md:px-5 md:py-[18px] ${on ? 'border-[1.5px] border-brand bg-tint' : 'border border-line bg-white'}`}>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="text-[16px] font-semibold">{x.label} <span className="text-[12px] font-medium text-muted">· {x.mode}</span></span>
                  <span className="text-[13px] text-muted">{x.pitch}</span>
                </span>
                <span className={`flex size-5 items-center justify-center rounded-full border-2 ${on ? 'border-brand' : 'border-line'}`}>{on && <span className="size-2.5 rounded-full bg-brand" />}</span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-col items-start justify-between gap-5 rounded-[20px] border border-line p-[22px] lg:flex-row lg:items-center md:p-8">
          <div className="flex max-w-[640px] flex-col gap-2.5">
            <h3 className="text-[22px] font-bold tracking-[-0.4px] md:text-[26px]">{a.headline}</h3>
            <p className="text-[15px] leading-normal text-muted">{a.note}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">{a.benefits.map((b) => <span key={b} className="inline-flex items-center gap-2 text-[14px]"><Check size={18} />{b}</span>)}</div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-center">
            <Button to={ASK} size="md" className="whitespace-nowrap">{a.cta}</Button>
            {a.secondary && <Link to="/contact" className="text-[14px] font-semibold underline">{a.secondary}</Link>}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {a.tiles.map(([t, line, img]) => (
            <Link key={t} to="/services" className="relative h-[320px] overflow-hidden rounded-[20px] bg-card-dark md:h-[380px]">
              <img src={img} alt={`A Vahanza driver with a ${t.replace(' Drivers', '').toLowerCase()} vehicle`} className="absolute inset-0 size-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#000000b3_0%,#00000000_38%,#00000000_58%,#000000cc_100%)]" />
              <div className="absolute top-[18px] right-5 left-5 flex items-start justify-between gap-3 text-white">
                <div><p className="text-[22px] leading-tight font-semibold">{t}</p><p className="mt-1 text-[13px] text-[#e0e0e0]">{line}</p></div>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#3a3a3a]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></span>
              </div>
              <div className="absolute right-5 bottom-[18px] left-5 flex flex-col gap-2 text-white">
                <p className="text-[12px] text-[#e0e0e0]">Available in</p>
                <div className="flex flex-wrap items-center gap-1.5">{['Rewa', 'Indore', 'Bhopal'].map((c) => <span key={c} className="rounded-full bg-[#2b2b2b] px-2.5 py-1 text-[12px] font-medium">{c}</span>)}<span className="text-[12px] text-[#e0e0e0]">&amp; more</span></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 3 · Why Vahanza — credibility */
function Why() {
  return (
    <section id="why" className="bg-ink page-x py-12 text-white md:py-24">
      <div className="wrap flex flex-col gap-6 md:gap-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-3.5"><Overline>WHY VAHANZA</Overline><H2 dark>One team behind<br />every driver.</H2></div>
          <p className="max-w-[400px] text-[15px] leading-normal text-inv-muted md:text-[16px]">You talk to one team. We find the driver, agree the terms and cover you if anything changes.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          <ProofTile card={<ContactCard />} title="One point of contact" body="A single team to plan, book and manage your driver needs." />
          <ProofTile card={<TermsCard />} title="Clear terms" body="Transparent terms so you know what to expect." />
          <ProofTile card={<ReplaceCard />} title="Replacement support" body="Replacement support to keep your work moving." />
        </div>
      </div>
    </section>
  )
}

/* 4 · How it works — mechanics */
function How() {
  return (
    <section id="how" className="page-x py-12 md:py-24">
      <div className="wrap flex flex-col gap-6 md:gap-12">
        <div className="flex flex-col gap-3.5"><Overline>HOW IT WORKS</Overline><H2>Three steps to your driver.</H2>
          <p className="text-[16px] text-muted md:text-[18px]">Request on the web, and the Vahanza team takes it from there.</p></div>
        <StepTiles />
      </div>
    </section>
  )
}

/* 5 · Where we start — proximity */
function Cities() {
  return (
    <section id="cities" className="page-x py-12 md:py-20">
      <div className="wrap flex flex-col items-center gap-5 text-center md:gap-10">
        <div className="flex flex-col items-center gap-3">
          <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.8px] md:text-[46px] md:tracking-[-1.5px]">Where Vahanza Is <Red>Starting</Red></h2>
          <p className="text-[16px] text-muted">Beginning in Madhya Pradesh, then major cities across India.</p>
        </div>
        <picture>
          <source media="(max-width: 767px)" srcSet={mapMobile} />
          <img src={mapDesktop} width="2400" height="1126" alt="Map of Vahanza launch cities across India" className="block w-full rounded-3xl border border-line" loading="lazy" />
        </picture>
        <Button to="/cities/rewa">Request your city</Button>
      </div>
    </section>
  )
}

/* 6 · Our promise — risk reversal */
function OurPromise() {
  return (
    <section id="promise" className="bg-ink page-x py-12 text-white md:py-24">
      <div className="wrap flex flex-col gap-7 md:gap-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-3.5"><Overline>OUR PROMISE</Overline><H2 dark>What we commit to.</H2></div>
          <p className="max-w-[420px] text-[16px] leading-[1.55] text-[#a8a8a8] md:text-[18px]">Rewa goes live first, so there are no customer reviews yet. These are the promises you can hold us to from the first booking.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:gap-x-6 md:gap-y-10">
          <ProofTile tall card={<TodayCard />} title="A replacement the same working day" body="If your driver is absent, we assign a trained replacement that working day. Your vehicle does not sit idle while we sort it out." />
          <ProofTile tall card={<VerifiedCard />} title="Every driver checked before assignment" body="Licence, background and route experience verified by our team. You never get handed an unknown name on the morning of a trip." />
          <ProofTile tall card={<AgreementCard />} title="Terms agreed in writing, up front" body="Hours, rate, duties and the replacement policy, signed before the driver starts. No charges you did not see coming." />
          <ProofTile tall card={<ManagerCard />} title="One person who knows your account" body="A named account manager for every vehicle you run, reachable directly. No call centre, no repeating your situation each time." />
        </div>
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-l-4 border-brand bg-cream px-6 py-5 text-ink sm:flex-row sm:items-center">
          <p className="text-[16px] leading-normal"><b>If we miss any of these, tell us.</b><span className="text-muted"> We will make it right, or you do not pay for that day.</span></p>
          <a href="#cities" className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white">Request Vahanza in your city</a>
        </div>
      </div>
    </section>
  )
}

/* 7 · FAQs — objections */
const FAQS = [
  ['What is Vahanza?', 'Vahanza is a managed driver service for businesses and individuals — cars, vans, buses and trucks, through one network.'],
  ['Which vehicles do you cover?', 'Cars, vans, buses, trucks and trailers, for businesses and individuals.'],
  ['How do I request a driver?', 'Choose your service, share your details and the Vahanza team will call you back.'],
  ['Where will you launch?', 'Rewa first, then Indore, Bhopal, Jabalpur and Gwalior. Delhi NCR, Mumbai, Pune, Hyderabad and Bengaluru are planned next.'],
]
function Faqs() {
  return (
    <section id="faqs" className="page-x py-12 md:py-24">
      <div className="mx-auto flex max-w-[880px] flex-col gap-5 md:gap-8">
        <h2 className="text-center text-[34px] leading-[1.1] font-bold tracking-[-0.8px] md:text-[46px] md:tracking-[-1.5px]">Frequently asked <Red>questions</Red></h2>
        <Faq items={FAQS} />
        <Link to="/faqs" className="inline-flex items-center gap-1.5 self-center text-[16px] font-semibold text-brand">See all questions <Arrow /></Link>
      </div>
    </section>
  )
}

export default function Home() {
  return (<><Hero /><Services /><Why /><How /><Cities /><OurPromise /><Faqs /></>)
}
