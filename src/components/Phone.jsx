// Phone mockups used in "How it works" (the three landing-page steps).
import logo from '../assets/logo-primary.svg'
import fleet from '../assets/service-fleet.webp'
import personal from '../assets/service-personal.webp'
import truck from '../assets/service-truck.webp'
import bus from '../assets/service-bus.webp'
import { Check } from './ui'

export function Phone({ children, scale = 1 }) {
  return (
    <div className="shrink-0 rounded-[34px] bg-ink p-2" style={{ width: 232 * scale, height: 400 * scale }}>
      <div className="relative h-full w-full overflow-hidden rounded-[27px] bg-white text-[11px] text-ink">
        <div className="absolute top-2 left-1/2 h-4 w-[60px] -translate-x-1/2 rounded-full bg-ink" />
        <div className="flex flex-col gap-2 px-3 pt-[34px] pb-3">{children}</div>
      </div>
    </div>
  )
}

const VTile = ({ img, label, on }) => (
  <div className={`flex flex-col items-center gap-1 rounded-[10px] border-[1.5px] p-1.5 ${on ? 'border-brand bg-tint' : 'border-line bg-white'}`}>
    <img src={img} alt="" className="h-11 w-full object-contain" /><span className="text-center text-[10px] font-semibold">{label}</span>
  </div>
)
const Chip = ({ on, children }) => (
  <span className={`flex-1 rounded-full border-[1.5px] py-1 text-center text-[10px] font-semibold ${on ? 'border-brand bg-tint text-brand' : 'border-line'}`}>{children}</span>
)

export const ScreenChoose = () => (
  <>
    <div className="flex items-center justify-between"><img src={logo} alt="Vahanza" className="h-4" /><span className="rounded-full border border-line px-2 py-0.5 text-[10px]">Rewa ▾</span></div>
    <div><p className="text-[13px] font-semibold">What do you need?</p><p className="text-[10px] text-muted">Choose a driver for your vehicle</p></div>
    <div className="grid grid-cols-2 gap-1.5"><VTile img={fleet} label="Fleet Drivers" /><VTile img={personal} label="Personal Drivers" /><VTile img={truck} label="Truck & Trailer" on /><VTile img={bus} label="Bus & Van" /></div>
    <div className="flex flex-col gap-1.5 rounded-[10px] border border-line p-2"><span className="text-[10px] text-muted">Booking for</span>
      <div className="flex gap-1.5"><span className="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold text-white">Business</span><span className="rounded-full border border-line px-2.5 py-0.5 text-[10px]">Individual</span></div></div>
  </>
)

export const ScreenPlan = () => (
  <>
    <p className="text-[12px] font-semibold">←  Truck &amp; Trailer Driver</p>
    <div className="grid grid-cols-2 rounded-full bg-soft p-[3px] text-center text-[10px] font-semibold"><span className="p-1.5 text-muted">On demand</span><span className="rounded-full border border-line bg-white p-1.5">Fixed plan</span></div>
    <div className="flex flex-col gap-1"><span className="text-[10px] font-semibold">Plan length</span><div className="flex gap-1"><Chip on>1 month</Chip><Chip>6 months</Chip><Chip>12 months</Chip></div></div>
    <div className="flex flex-col gap-1"><span className="text-[10px] font-semibold">Drivers needed</span><div className="flex items-center justify-between rounded-full border border-line px-3 py-1.5 font-semibold"><span>−</span><span>2 drivers</span><span>+</span></div></div>
    <div className="flex flex-col gap-1"><span className="text-[10px] font-semibold">Start date</span><div className="flex justify-between rounded-[10px] border border-line px-2.5 py-1.5"><span>Mon, 15 Dec</span><span className="text-muted">▾</span></div></div>
    <p className="rounded-lg bg-soft p-1.5 text-[10px] text-muted">Replacement support included if a driver is absent.</p>
  </>
)

export const ScreenConfirmed = () => (
  <>
    <p className="text-[12px] font-semibold">←  Request</p>
    <div className="flex items-start gap-2 rounded-[10px] border border-line p-2"><Check color="#1E7B3A" size={16} /><div><p className="font-semibold">Request confirmed</p><p className="text-[10px] text-muted">Our team called you and confirmed your plan.</p></div></div>
    <p className="font-semibold">Your driver</p>
    <div className="flex items-center gap-2 rounded-[10px] border border-line p-2"><span className="flex size-7 items-center justify-center rounded-full bg-navy text-[10px] font-semibold text-white">RK</span>
      <div className="flex-1"><p className="font-semibold">Ravi K.</p><p className="text-[10px] text-muted">Truck &amp; Trailer · Monthly</p></div><span className="rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-semibold text-white">Call</span></div>
    <div className="rounded-[10px] bg-soft px-2">
      {[['Start date', 'Mon, 15 Dec'], ['Reporting time', '8:00 AM'], ['Location', 'Rewa depot']].map(([k, v], i) => (
        <div key={k} className={`flex justify-between py-1.5 ${i < 2 ? 'border-b border-line' : ''}`}><span className="text-muted">{k}</span><span className="font-semibold">{v}</span></div>
      ))}
    </div>
  </>
)

export const STEPS = [
  { screen: <ScreenChoose />, title: 'Choose your service', desc: 'Pick a driver for a car, van, bus, truck or trailer, for your business or your family.' },
  { screen: <ScreenPlan />, title: 'Pick on demand or a fixed plan', desc: 'Book by the hour, day or trip, or set up a monthly or yearly driver.' },
  { screen: <ScreenConfirmed />, title: 'We call you, your driver arrives', desc: 'Our team calls to confirm the details, then your driver reaches you on time.' },
]

export function StepTiles() {
  return (
    <div className="grid gap-8 md:grid-cols-3 md:gap-6">
      {STEPS.map((s, i) => (
        <article key={s.title} className="flex flex-col gap-[18px]">
          <div className="dots-red flex h-[340px] items-end justify-center overflow-hidden rounded-[20px] md:h-[380px]">
            <div className="-mb-[60px]"><Phone>{s.screen}</Phone></div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[12px] font-semibold tracking-[1.2px] text-brand">STEP {i + 1}</p>
            <h3 className="text-[22px] font-semibold">{s.title}</h3>
            <p className="text-[16px] leading-normal text-muted">{s.desc}</p>
          </div>
        </article>
      ))}
    </div>
  )
}
