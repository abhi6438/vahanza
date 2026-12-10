import { useCallback, useEffect, useRef, useState } from 'react'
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
    <div className="absolute top-full right-[-280px] z-30 pt-2"><div id="menu-services" className="flex w-[640px] flex-col gap-3 rounded-[20px] border border-line bg-white p-5">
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
    <Link to={`/cities/${citySlug(c)}`} onClick={onPick} className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[15px] font-medium hover:bg-soft ${kind === 'plan' ? 'text-muted' : ''}`}>
      <span className={`size-2.5 rounded-full ${kind === 'plan' ? 'border-2 border-inv-muted' : 'bg-brand'}`} />
      {c}
      {c === 'Rewa' && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">First city</span>}
    </Link>
  )
}
const GroupLabel = ({ children }) => <p className="px-3 text-[11px] font-semibold tracking-[1.2px] text-muted">{children}</p>

function CitiesPanel({ onPick }) {
  return (
    <div className="absolute top-full right-[-140px] z-30 pt-2"><div id="menu-cities" className="flex w-[440px] flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
      <div><GroupLabel>LIVE FIRST</GroupLabel><CityRow c="Rewa" kind="live" onPick={onPick} /></div>
      <div><GroupLabel>LAUNCHING NEXT</GroupLabel><div className="grid grid-cols-2">{LAUNCH_CITIES.slice(1).map((c) => <CityRow key={c} c={c} kind="next" onPick={onPick} />)}</div></div>
      <div><GroupLabel>PLANNED</GroupLabel><div className="grid grid-cols-2">{PLANNED_CITIES.map((c) => <CityRow key={c} c={c} kind="plan" onPick={onPick} />)}</div></div>
      <Link to="/contact" onClick={onPick} className="flex items-center justify-between rounded-xl bg-soft px-3.5 py-3 text-[14px] font-semibold">Don&apos;t see your city? Request your city<Arrow /></Link>
    </div></div>
  )
}

function MobileMenu({ onClose }) {
  const [open, setOpen] = useState('services')
  const box = useRef(null)
  // Behave like a dialog: focus inside, Tab stays inside, Escape closes, page behind does not scroll.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.querySelector('button')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key !== 'Tab' || !box.current) return
      const f = [...box.current.querySelectorAll('a[href], button')]
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey) }
  }, [onClose])
  const row = 'block border-b border-line py-[18px] text-[18px] font-semibold'
  const label = 'pt-1.5 text-[11px] font-semibold tracking-[1.2px] text-muted'
  const Acc = ({ id, label: text, children }) => (
    <div className="border-b border-line">
      <button onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id}
        className={`flex w-full items-center justify-between py-[18px] text-[18px] font-semibold ${open === id ? 'text-brand' : ''}`}>
        {text}<Chevron up={open === id} />
      </button>
      {open === id && <div className="flex flex-col gap-2 pb-4">{children}</div>}
    </div>
  )
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-white lg:hidden">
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
              <p className={label}>{g.title.toUpperCase()} · {g.mode.toUpperCase()}</p>
              {g.items.map((it) => (
                <Link key={it.label} to={it.to} onClick={onClose} className="flex flex-col py-2.5">
                  <span className="text-[15px] font-semibold">{it.label}</span><span className="text-[13px] text-muted">{it.line}</span>
                </Link>
              ))}
            </div>
          ))}
        </Acc>
        <Acc id="cities" label="Cities">
          <p className={label}>LIVE FIRST</p>
          <CityRow c="Rewa" kind="live" onPick={onClose} />
          <p className={label}>LAUNCHING NEXT</p>
          <div className="grid grid-cols-2">{LAUNCH_CITIES.slice(1).map((c) => <CityRow key={c} c={c} kind="next" onPick={onClose} />)}</div>
          <p className={label}>PLANNED</p>
          <div className="grid grid-cols-2">{PLANNED_CITIES.map((c) => <CityRow key={c} c={c} kind="plan" onPick={onClose} />)}</div>
          <Link to="/contact#message" onClick={onClose} className="mt-1.5 flex items-center justify-between rounded-xl bg-soft px-3.5 py-3 text-[14px] font-semibold">Request your city<Arrow /></Link>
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
  const burger = useRef(null)
  const timer = useRef(null)
  const openedBy = useRef(null) // 'hover' or 'click': a click on a hover-opened menu keeps it open
  const openMenu = (m, how) => { clearTimeout(timer.current); openedBy.current = how; setMenu(m) }
  const closeSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMenu(null), 250) }
  const onButton = (m) => {
    if (menu === m && openedBy.current === 'click') setMenu(null)
    else openMenu(m, 'click')
  }
  const closeMobile = useCallback(() => { setMobile(false); burger.current?.focus() }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { setMenu(null); setMobile(false) }, [loc.pathname, loc.hash, loc.key])
  useEffect(() => {
    const close = (e) => { if (navRef.current && !navRef.current.contains(e.target)) setMenu(null) }
    const esc = (e) => {
      if (e.key !== 'Escape' || !navRef.current) return
      setMenu((m) => { if (m) navRef.current.querySelector(`[aria-controls="menu-${m}"]`)?.focus(); return null })
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [])
  const activeMenu = (m) => (m === 'services' && loc.pathname.startsWith('/services')) || (m === 'cities' && loc.pathname.startsWith('/cities'))

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white page-x">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link to="/" aria-label="Vahanza home"><img src={logo} alt="Vahanza" width="179" height="40" className="h-9 w-auto lg:h-10" /></Link>
        <nav ref={navRef} aria-label="Main" className="hidden items-center gap-10 self-stretch text-[16px] font-medium lg:flex"
          onMouseLeave={closeSoon} onMouseEnter={() => clearTimeout(timer.current)}
          onBlur={(e) => { if (!navRef.current.contains(e.relatedTarget)) setMenu(null) }}>
          {NAV.map((n) => n.menu ? (
            <div key={n.label} className="relative flex h-full items-center">
              <button onClick={() => onButton(n.menu)} onMouseEnter={() => openMenu(n.menu, 'hover')}
                aria-expanded={menu === n.menu} aria-controls={`menu-${n.menu}`}
                className={`flex items-center gap-1 ${menu === n.menu || activeMenu(n.menu) ? 'text-brand' : ''}`}>
                {n.label}<Chevron up={menu === n.menu} />
              </button>
              {menu === n.menu && (n.menu === 'services' ? <ServicesPanel onPick={() => setMenu(null)} /> : <CitiesPanel onPick={() => setMenu(null)} />)}
            </div>
          ) : (
            <NavLink key={n.label} to={n.to} className={({ isActive }) => (isActive ? 'text-brand' : '')}>{n.label}</NavLink>
          ))}
        </nav>
        <button ref={burger} aria-label="Open menu" aria-expanded={mobile} onClick={() => setMobile(true)} className="flex size-11 items-center justify-center lg:hidden">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      {mobile && <MobileMenu onClose={closeMobile} />}
    </header>
  )
}
