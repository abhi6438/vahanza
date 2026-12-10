import { Button, Check, ProofTile, Red } from '../components/ui'
import { TodayCard, AgreementCard, FreeRequestCard } from '../components/cards'
import { Phone, ScreenChoose, ScreenPlan, ScreenConfirmed, StepTiles } from '../components/Phone'
import { Num, PageHero, Section, SectionHead } from '../components/page'
import Faq from '../components/Faq'
import { ASK } from '../data/site'

const QUICK = [['Choose your service', 'Car, van, bus, truck or trailer'], ['Pick on demand or a fixed plan', 'Hour, day, trip, month or year'], ['We call you, your driver arrives', 'Details confirmed on the call']]
const PATHS = [
  { title: 'For businesses', mode: 'Fixed plans · monthly or yearly', icon: 'biz', steps: [
    ['You ask for a fleet quote', 'Tell us your vehicles, routes and how many drivers.'], ['We call you back', 'We agree hours, plan length and pay with you.'],
    ['You sign the terms', 'Everything is written down before day one.'], ['Drivers start', 'A named account manager looks after your fleet.']] },
  { title: 'For individuals', mode: 'On demand · hour, day or trip', icon: 'person', steps: [
    ['You request a driver', 'Name, phone, city and vehicle. That is all.'], ['We call you back', 'We confirm the time, place and how long you need.'],
    ['Your driver is confirmed', "You get the driver's name and number before the trip."], ['Pay for what you use', 'By the hour, day or trip. No contract.']] },
]
const RISK = [
  [<TodayCard />, 'If a driver is absent', 'We send a trained replacement the same working day, so your vehicle does not sit idle.'],
  [<AgreementCard />, 'If you are not sure of the terms', 'Hours, rate and replacement are written down and signed before the driver starts.'],
  [<FreeRequestCard />, 'If you change your mind', 'Sending a request costs nothing. No payment, no account, no app to download.'],
]
const FAQS = [
  ['Do I pay to send a request?', 'No. Sending a request is free. You decide after our team calls you.'],
  ['How soon will you call me back?', '[CALLBACK TIME, e.g. within 2 working hours]. We call on the number you share.'],
  ['Can I book a driver for just one day?', 'Yes. Individuals can book by the hour, day or trip. Businesses usually take a monthly or yearly plan.'],
  ['What happens if my driver does not come?', 'Tell us, and we send a replacement the same working day.'],
  ['Which cities can I book in?', 'Rewa first, then Indore, Bhopal, Jabalpur and Gwalior.'],
]
const APP_FEATS = ['Request a driver in under a minute', "See your driver's name, photo and start time", 'Call your Vahanza team in one tap', 'Your plan, terms and receipts in one place']

const PathIcon = ({ kind }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EB473D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'biz' ? <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" /></> : <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>}
  </svg>
)

function StoreBadge({ store }) {
  return (
    <span role="img" aria-label={`${store} app, coming soon`} className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl bg-ink py-2.5 pr-4 pl-3 text-white sm:flex-none">
      {store === 'Google Play'
        ? <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l10 9-10 9z" fill="#34A853" /><path d="M4 3l13 7.5-3 1.5z" fill="#FBBC04" /><path d="M4 21l13-7.5-3-1.5z" fill="#EA4335" /><path d="M17 10.5L20 12l-3 1.5-3-1.5z" fill="#4285F4" /></svg>
        : <svg width="20" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8C6.9 7.3 5.4 8.2 4.6 9.7c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.4 2.9 2.4 1.2 0 1.6-.8 3-.8s1.8.8 3 .8 2-1.2 2.8-2.3c.9-1.3 1.2-2.6 1.3-2.7-.1 0-2.4-.9-2.4-3.6zM14.2 5.5c.6-.8 1.1-1.8 1-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.8 1 .1 2.1-.5 2.7-1.3z" /></svg>}
      <span className="flex flex-col leading-tight"><span className="text-[10px] font-semibold tracking-[0.8px] text-inv-muted">COMING SOON</span><span className="text-[16px] font-semibold">{store}</span></span>
    </span>
  )
}

function AppSection() {
  return (
    <section className="page-x pb-12 md:pb-24">
      <div className="wrap flex flex-col gap-[18px] overflow-hidden rounded-[20px] bg-tint px-5 pt-8 md:items-center md:gap-10 md:rounded-[24px] md:px-12 md:pt-14">
        <div className="flex max-w-[760px] flex-col gap-4 md:items-center md:text-center">
          <p className="text-[12px] font-semibold tracking-[1.2px] text-brand">THE VAHANZA APP</p>
          <h2 className="text-[32px] leading-[1.1] font-bold tracking-[-0.6px] md:text-[56px] md:leading-[1.08] md:tracking-[-1.5px]">Your driver, in one app. <br className="hidden md:block" /><Red>Coming soon.</Red></h2>
          <p className="text-[15px] leading-normal text-muted md:text-[18px]">The Android and iOS apps are on the way. You do not have to wait: request on the web today and our team calls you back.</p>
        </div>
        <ul className="grid max-w-[760px] gap-2.5 text-[15px] leading-normal md:grid-cols-2 md:gap-x-10 md:gap-y-3.5 md:text-[16px]">
          {APP_FEATS.map((f) => <li key={f} className="flex items-start gap-2.5"><Check /><span>{f}</span></li>)}
        </ul>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex gap-2.5 md:gap-3"><StoreBadge store="Google Play" /><StoreBadge store="App Store" /></div>
          <span className="mx-2 hidden h-9 w-px bg-blush md:block" />
          <Button to={ASK}>Request a driver</Button>
        </div>
        {/* Three phones in a fan; the whole fan is drawn at full size and scaled down on phones */}
        <div aria-hidden="true" className="relative -mx-5 -mb-[44px] h-[270px] md:mx-0 md:-mb-[90px] md:h-[430px] md:w-full">
          <div className="absolute bottom-0 left-1/2 h-[430px] w-[560px] origin-bottom -translate-x-1/2 scale-[0.62] md:scale-100">
            <div className="absolute bottom-2 left-1/2 origin-bottom -translate-x-[115%] -rotate-[9deg]"><Phone scale={0.86}><ScreenChoose /></Phone></div>
            <div className="absolute bottom-2 left-1/2 origin-bottom translate-x-[15%] rotate-[9deg]"><Phone scale={0.86}><ScreenPlan /></Phone></div>
            <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2"><Phone><ScreenConfirmed /></Phone></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function How() {
  return (
    <>
      <PageHero center trail={[['How it works']]} pill="How it works" title={<>Request on the web. <br className="hidden md:block" />We take it from there.</>}
        sub="Three steps, one phone call, and your driver starts. No payment, no account, no app."
        sideClass="hidden lg:flex" side={
          <div className="flex w-full max-w-[400px] flex-col gap-3 lg:py-10">
            {QUICK.map(([t, d], i) => (
              <div key={t} className="flex items-center gap-3.5 rounded-2xl border border-line bg-white px-[18px] py-4">
                <Num n={i + 1} /><div><p className="text-[16px] font-semibold">{t}</p><p className="text-[14px] text-muted">{d}</p></div>
              </div>
            ))}
          </div>
        }>
        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center md:gap-4">
          <Button to={ASK}>Request a driver</Button><p className="text-[14px] text-muted">Free to request. Our team calls you back.</p>
        </div>
      </PageHero>

      <Section>
        <SectionHead over="TWO PATHS" title={<>Business or personal, <Red>the steps fit you.</Red></>} sub="The steps are the same. What we agree on the call is different." />
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {PATHS.map((p) => (
            <div key={p.title} className="flex flex-col gap-[22px] rounded-[20px] border border-line bg-white p-6 md:p-9">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-tint"><PathIcon kind={p.icon} /></span>
                <div><p className="text-[20px] font-semibold md:text-[22px]">{p.title}</p><p className="text-[14px] text-muted">{p.mode}</p></div>
              </div>
              <div>
                {p.steps.map(([t, d], k) => (
                  <div key={t} className="flex gap-3.5">
                    <div className="flex flex-col items-center"><Num n={k + 1} size="sm" />{k < 3 && <span className="min-h-5 w-0.5 flex-1 bg-line" />}</div>
                    <div className={`flex flex-col gap-0.5 ${k < 3 ? 'pb-4' : ''}`}><p className="text-[16px] font-semibold md:text-[17px]">{t}</p><p className="text-[14px] leading-normal text-muted md:text-[15px]">{d}</p></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="tint">
        <SectionHead over="THE STEPS" title="Three steps to your driver." sub={<span className="hidden md:inline">Request on the web, and the Vahanza team takes it from there.</span>} />
        <StepTiles />
      </Section>

      <Section tone="ink">
        <SectionHead dark over="IF SOMETHING GOES WRONG" title={<>We have a plan <br className="hidden md:block" />for that too.</>}
          right={<p className="max-w-[400px] text-[15px] leading-normal text-inv-muted md:text-[16px]">Rewa goes live first, so there are no customer reviews yet. These are the commitments you can hold us to.</p>} />
        <div className="grid gap-8 md:grid-cols-2 md:gap-6 lg:grid-cols-3 md:[&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">{RISK.map(([c, t, d]) => <ProofTile key={t} card={c} title={t} body={d} />)}</div>
      </Section>

      <section className="page-x py-12 md:py-24">
        <div className="mx-auto flex max-w-[880px] flex-col gap-6 md:gap-8">
          <h2 className="text-[32px] leading-[1.08] font-bold tracking-[-0.8px] md:text-center md:text-[56px] md:tracking-[-1.5px]">Questions about <Red>the steps</Red></h2>
          <Faq items={FAQS} />
        </div>
      </section>

      <AppSection />
    </>
  )
}
