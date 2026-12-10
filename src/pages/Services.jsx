import fleetCut from '../assets/service-fleet.webp'
import driverFleet from '../assets/driver-fleet.webp'
import driverPersonal from '../assets/driver-personal.webp'
import driverTruck from '../assets/driver-truck.webp'
import driverVan from '../assets/driver-van.webp'
import { Button, Red } from '../components/ui'
import { Bullets, PageHero, Section, SectionHead } from '../components/page'
import { ASK } from '../data/site'

const SERVICES = [
  { id: 'fleet', badge: 'BUSINESS', title: 'Fleet Drivers', img: driverFleet, cta: 'Request fleet drivers',
    text: 'Drivers for company cars, vans and staff vehicles, on fixed monthly or yearly plans.',
    points: ['Monthly or yearly contracts', 'One point of contact for all drivers', 'Replacement if a driver is absent'], who: 'Companies, rental and travel operators' },
  { id: 'personal', badge: 'PERSONAL', title: 'Personal Drivers', img: driverPersonal, cta: 'Request a personal driver',
    text: 'A driver for your own car, when you need one. For daily use, a trip out of town, or every month.',
    points: ['Book for a day or a month', 'Outstation trips', 'A regular monthly driver'], who: 'Families and business owners' },
  { id: 'truck', badge: 'BUSINESS', title: 'Truck & Trailer Drivers', img: driverTruck, cta: 'Request truck drivers',
    text: 'Drivers for trucks and trailers, for city delivery and long routes, on monthly or yearly plans.',
    points: ['City delivery', 'Long routes', 'Fleet requirements'], who: 'Transporters and logistics fleet owners' },
  { id: 'bus', badge: 'BUSINESS', title: 'Bus & Van Drivers', img: driverVan, cta: 'Request bus or van drivers',
    text: 'Drivers for schools, offices and travel operators who run buses and vans every day.',
    points: ['Staff pickup and drop', 'School routes', 'Tour trips'], who: 'Schools, offices and tour operators' },
]
const PERIODS = [['Daily', 'For a day or a short trip.'], ['Monthly', 'A regular driver, month by month.'], ['Yearly', 'A long contract for fleets.'], ['Custom', 'Any period you need.']]

export default function Services() {
  return (
    <>
      <PageHero trail={[['Our services']]} pill="Our services" title={<>Drivers for every <br className="hidden md:block" />vehicle and every need.</>}
        sub={<>For businesses and for individuals. Tell us what you drive and for how long<span className="hidden md:inline">, and we find the right driver</span>.</>}
        side={<img src={fleetCut} alt="A Vahanza fleet driver with a company car" width="817" height="439" fetchPriority="high" className="mb-0 block h-auto w-full max-w-[520px] lg:mb-12" />}>
        <div className="flex flex-wrap gap-2 md:gap-3">
          {SERVICES.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full border border-line bg-white px-3.5 py-2.5 text-[14px] font-medium hover:border-ink md:px-[18px] md:py-3 md:text-[15px]"><span className="md:hidden">{s.title.replace(' Drivers', '')}</span><span className="hidden md:inline">{s.title}</span></a>
          ))}
        </div>
      </PageHero>

      <Section className="!pb-0 hidden md:block">
        <SectionHead over="WHO IT'S FOR" title={<>Two ways to <Red>book a driver.</Red></>} />
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <div className="flex flex-col gap-3 rounded-[20px] border-[1.5px] border-brand bg-tint p-6 md:p-8">
            <h3 className="text-[21px] font-semibold md:text-[24px]">For businesses</h3>
            <p className="text-[15px] leading-normal text-muted md:text-[16px]">Monthly or yearly contracts for your fleet, with one contact and replacement support.</p>
            <p className="text-[15px] font-medium">Fleet · Truck &amp; Trailer · Bus &amp; Van</p>
          </div>
          <div className="flex flex-col gap-3 rounded-[20px] border border-line p-6 md:p-8">
            <h3 className="text-[21px] font-semibold md:text-[24px]">For individuals</h3>
            <p className="text-[15px] leading-normal text-muted md:text-[16px]">A driver for your own car, by the day, for a trip, or every month.</p>
            <p className="text-[15px] font-medium">Personal Drivers</p>
          </div>
        </div>
      </Section>

      {SERVICES.map((s, k) => (
        <section key={s.id} id={s.id} className="scroll-mt-4 page-x pt-12 md:pt-24">
          <div className={`wrap flex flex-col gap-6 md:gap-16 lg:items-center ${k % 2 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
            <img src={s.img} alt={`A Vahanza driver in uniform with a ${s.title.replace(' Drivers', '').toLowerCase()} vehicle`}
              loading="lazy" className="h-[240px] w-full rounded-2xl object-cover object-[50%_25%] md:h-[440px] md:rounded-[20px] lg:min-w-0 lg:flex-[1_1_440px]" />
            <div className="flex min-w-0 flex-col items-start gap-4 md:gap-[18px] lg:flex-[1_1_460px]">
              <span className={`rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[1.2px] text-white ${s.badge === 'PERSONAL' ? 'bg-ink' : 'bg-brand'}`}>{s.badge}</span>
              <h2 className="text-[30px] leading-[1.08] font-bold tracking-[-0.8px] md:text-[46px] md:tracking-[-1.2px]">{s.title}</h2>
              <p className="text-[15px] leading-normal text-muted md:text-[18px]">{s.text}</p>
              <Bullets items={s.points} />
              <p className="text-[14px] text-muted md:text-[15px]">Good for: <span className="font-medium text-ink">{s.who}</span></p>
              <div className="mt-1.5 flex w-full flex-col md:w-auto"><Button to={ASK}><span className="md:hidden">Enquire now</span><span className="hidden md:inline">{s.cta}</span></Button></div>
            </div>
          </div>
        </section>
      ))}

      <Section tone="ink" className="mt-12 md:mt-24">
        <SectionHead dark over="PLANS" title={<>Choose the period <br className="hidden md:block" />that suits you.</>}
          right={<p className="hidden max-w-[400px] text-[16px] leading-normal text-inv-muted md:block">You decide the period and pay. Our team agrees the details with you on the call.</p>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
          {PERIODS.map(([a, b]) => (
            <div key={a} className="dots-dark flex flex-col gap-1.5 rounded-2xl p-[18px] md:gap-2.5 md:rounded-[20px] md:p-7">
              <h3 className="text-[19px] font-semibold md:text-[24px]">{a}</h3>
              <p className="text-[13px] leading-normal text-inv-muted md:text-[15px]">{b}</p>
            </div>
          ))}
        </div>
        <p className="text-[14px] leading-normal text-inv-muted md:hidden">You decide the period and pay. Our team agrees the details with you on the call.</p>
      </Section>

      <section className="page-x py-8 md:py-16">
        <div className="wrap flex flex-col items-start gap-4 rounded-2xl border-[1.5px] border-dashed border-blush bg-tint p-5 md:flex-row md:items-center md:justify-between md:rounded-[20px] md:px-10 md:py-7">
          <div className="flex flex-col gap-1.5">
            <p className="text-[18px] font-semibold md:text-[20px]">More vehicle types coming soon</p>
            <p className="text-[14px] text-muted md:text-[15px]">JCB and other machines will be added after launch.<span className="hidden md:inline"> Tell us what you need.</span></p>
          </div>
          <Button to={ASK} kind="outline">Tell us your need</Button>
        </div>
      </section>
    </>
  )
}
