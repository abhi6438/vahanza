import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo-primary.svg'
import { NAV, SERVICES_MENU, LAUNCH_CITIES, PLANNED_CITIES, citySlug } from '../data/site'
import { Arrow, Chevron } from './ui'

const BizIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EB473D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
  </svg>
)
const PersonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EB473D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
)

function ServicesPanel({ onPick }) {
  return (
    <div className="absolute top-full right-[-280px] z-30 pt-2"><div role="menu" className="flex w-[640px] flex-col gap-3 rounded-[20px] border border-line bg-white p-5">
      <div className="flex gap-4">
        {SERVICES_MENU.map((g, i) => (
          <div key={g.id} className={`flex min-w-0 flex-1 flex-col gap-1.5 ${i ? 'border-l border-line pl-4' : ''}`}>
            <div className="mb-1 flex items-center gap-2.5 border-b border-line px-3 pb-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-tint">{g.id === 'business' ? <BizIcon /> : <PersonIcon />}</span>
              <span className="flex flex-col"><span className="text-[14px] font-semibold">{g.title}</span><span className="text-[12px] text-muted">{g.mode}</span></span>
            </div>
            {g.items.map((it) => (
              <Link key={it.label + g.id} to={it.to} onClick={onPick} className="flex flex-col gap-0.5 rounded-xl px-3 py-2.5 hover:bg-soft">
                <span className="text-[15px] font-semibold">{it.label}</span>
                <span className="text-[13px] text-muted">{it.line}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <Link to="/services" onClick={onPick} className="flex items-center justify-between rounded-xl bg-soft px-3.5 py-3 text-[14px] font-semibold">See all services<Arrow /></Link>
    </div></div>
  )
}

function CityRow({ c, kind, onPick }) {
  return (
    <Link to={`/cities/${citySlug(c)}`} onClick={onPick} className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[15px] font-medium hover:bg-soft ${kind === 'plan' ? 'text-[#9a9a9a]' : ''}`}>
      <span className={`size-2.5 rounded-full ${kind === 'plan' ? 'border-2 border-inv-muted' : 'bg-brand'}`} />
      {c}
      {c === 'Rewa' && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">First city</span>}
    </Link>
  )
}
const GroupLabel = ({ children }) => <p className="px-3 text-[11px] font-semibold tracking-[1.2px] text-muted">{children}</p>

function CitiesPanel({ onPick }) {
  return (
    <div className="absolute top-full right-[-140px] z-30 pt-2"><div role="menu" className="flex w-[440px] flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
      <div><GroupLabel>LIVE FIRST</GroupLabel><CityRow c="Rewa" kind="live" onPick={onPick} /></div>
      <div><GroupLabel>LAUNCHING NEXT</GroupLabel><div className="grid grid-cols-2">{LAUNCH_CITIES.slice(1).map((c) => <CityRow key={c} c={c} kind="next" onPick={onPick} />)}</div></div>
      <div><GroupLabel>PLANNED</GroupLabel><div className="grid grid-cols-2">{PLANNED_CITIES.map((c) => <CityRow key={c} c={c} kind="plan" onPick={onPick} />)}</div></div>
      <Link to="/contact" onClick={onPick} className="flex items-center justify-between rounded-xl bg-soft px-3.5 py-3 text-[14px] font-semibold">Don&apos;t see your city? Request your city<Arrow /></Link>
    </div></div>
  )
}

function MobileMenu({ onClose }) {
  const [open, setOpen] = useState('services')
  const row = 'block border-b border-line py-[18px] text-[18px] font-semibold'
  const Acc = ({ id, label, children }) => (
    <div className="border-b border-line">
      <button onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id}
        className={`flex w-full items-center justify-between py-[18px] text-[18px] font-semibold ${open === id ? 'text-brand' : ''}`}>
        {label}<Chevron up={open === id} />
      </button>
      {open === id && <div className="flex flex-col gap-2 pb-4">{children}</div>}
    </div>
  )
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white lg:hidden">
      <div className="flex h-16 items-center justify-between border-b border-line px-6">
        <img src={logo} alt="Vahanza" className="h-9" />
        <button aria-label="Close menu" onClick={onClose} className="flex size-11 items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <nav className="flex flex-col px-6 pt-2 pb-6">
        <Link to="/why-vahanza" className={row} onClick={onClose}>Why us</Link>
        <Acc id="services" label="Services">
          {SERVICES_MENU.map((g) => (
            <div key={g.id}>
              <p className="pt-1.5 text-[11px] font-semibold tracking-[1.2px] text-muted">{g.title.toUpperCase()} · {g.mode.toUpperCase()}</p>
              {g.items.map((it) => (
                <Link key={it.label} to={it.to} onClick={onClose} className="flex flex-col py-2.5">
                  <span className="text-[15px] font-semibold">{it.label}</span><span className="text-[13px] text-muted">{it.line}</span>
                </Link>
              ))}
            </div>
          ))}
        </Acc>
        <Acc id="cities" label="Cities">
          {[...LAUNCH_CITIES, ...PLANNED_CITIES].map((c) => <CityRow key={c} c={c} kind={PLANNED_CITIES.includes(c) ? 'plan' : 'live'} onPick={onClose} />)}
        </Acc>
        <Link to="/how-it-works" className={row} onClick={onClose}>How it works</Link>
        <Link to="/faqs" className={row} onClick={onClose}>FAQs</Link>
      </nav>
    </div>
  )
}

export default function Header() {
  const [menu, setMenu] = useState(null)
  const [mobile, setMobile] = useState(false)
  const loc = useLocation()
  const navRef = useRef(null)
  const timer = useRef(null)
  const openMenu = (m) => { clearTimeout(timer.current); setMenu(m) }
  const closeSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMenu(null), 250) }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { setMenu(null); setMobile(false) }, [loc.pathname, loc.hash])
  useEffect(() => {
    const close = (e) => { if (navRef.current && !navRef.current.contains(e.target)) setMenu(null) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  const activeMenu = (m) => (m === 'services' && loc.pathname.startsWith('/services')) || (m === 'cities' && loc.pathname.startsWith('/cities'))

  return (
    <header className="relative z-20 border-b border-line bg-white page-x">
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link to="/" aria-label="Vahanza home"><img src={logo} alt="Vahanza" className="h-9 lg:h-10" /></Link>
        <nav ref={navRef} aria-label="Main" className="hidden items-center gap-10 text-[16px] font-medium lg:flex self-stretch" onMouseLeave={closeSoon} onMouseEnter={() => clearTimeout(timer.current)}>
          {NAV.map((n) => n.menu ? (
            <div key={n.label} className="relative flex h-full items-center">
              <button onClick={() => setMenu(menu === n.menu ? null : n.menu)} onMouseEnter={() => openMenu(n.menu)} aria-expanded={menu === n.menu}
                className={`flex items-center gap-1 ${menu === n.menu || activeMenu(n.menu) ? 'text-brand' : ''}`}>
                {n.label}<Chevron up={menu === n.menu} />
              </button>
              {menu === n.menu && (n.menu === 'services' ? <ServicesPanel onPick={() => setMenu(null)} /> : <CitiesPanel onPick={() => setMenu(null)} />)}
            </div>
          ) : (
            <NavLink key={n.label} to={n.to} className={({ isActive }) => (isActive ? 'text-brand' : '')}>{n.label}</NavLink>
          ))}
        </nav>
        <button aria-label="Open menu" onClick={() => setMobile(true)} className="flex size-11 items-center justify-center lg:hidden">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      {mobile && <MobileMenu onClose={() => setMobile(false)} />}
    </header>
  )
}
