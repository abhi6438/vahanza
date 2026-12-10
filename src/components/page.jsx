// Building blocks shared by the inner pages.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Pill } from './ui'

/** "Home › Cities › Rewa" — every part but the last is a link. */
export function Crumbs({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-muted md:text-[14px]">
      <Link to="/" className="hover:text-ink">Home</Link>
      {trail.map(([label, to], i) => (
        <span key={label}>
          <span className="px-2">›</span>
          {to && i < trail.length - 1 ? <Link to={to} className="hover:text-ink">{label}</Link> : <span className="text-ink">{label}</span>}
        </span>
      ))}
    </nav>
  )
}

/** Inner-page hero: dotted background, glow, breadcrumbs, pill, h1, text, then whatever comes in children. */
export function PageHero({ trail, pill, title, sub, children, side, sideClass = '', center = false }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-white page-x">
      <div className="dots-light absolute inset-0" aria-hidden="true" />
      <div className="hero-glow absolute -bottom-40 -left-40 size-[520px] rounded-full md:size-[720px]" aria-hidden="true" />
      <div className={`wrap relative flex flex-col gap-8 lg:flex-row lg:gap-12 ${center ? 'lg:items-center' : 'lg:items-end'}`}>
        <div className="flex min-w-0 flex-col items-start gap-[18px] pt-8 pb-10 md:gap-6 md:pt-16 md:pb-[72px] lg:flex-[1_1_560px]">
          <Crumbs trail={trail} />
          <Pill>{pill}</Pill>
          <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-1.2px] md:text-[56px] md:tracking-[-1.5px]">{title}</h1>
          {sub && <p className="max-w-[580px] text-[16px] leading-normal text-muted md:text-[20px]">{sub}</p>}
          {children}
        </div>
        {side && <div className={`flex min-w-0 justify-center pb-10 lg:flex-[1_1_400px] lg:justify-end lg:pb-0 ${sideClass}`}>{side}</div>}
      </div>
    </section>
  )
}

export function Section({ id, tone = 'white', className = '', children }) {
  const bg = { white: 'bg-white', tint: 'bg-tint', ink: 'bg-ink text-white', soft: 'bg-soft' }[tone]
  return (
    <section id={id} className={`${bg} page-x py-12 md:py-24 ${className}`}>
      <div className="wrap flex flex-col gap-6 md:gap-10">{children}</div>
    </section>
  )
}

export function SectionHead({ over, title, sub, dark = false, center = false, right }) {
  return (
    <div className={`flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between ${center ? 'md:items-center md:text-center lg:justify-center' : ''}`}>
      <div className={`flex max-w-[760px] flex-col gap-3.5 md:gap-4 ${center ? 'md:items-center' : ''}`}>
        {over && <p className="text-[12px] font-semibold tracking-[1.2px] text-brand">{over}</p>}
        <h2 className={`text-[32px] leading-[1.08] font-bold tracking-[-0.6px] md:text-[56px] md:tracking-[-1.5px] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
        {sub && <p className={`text-[15px] leading-normal md:text-[18px] ${dark ? 'text-inv-muted' : 'text-muted'}`}>{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export function Bullets({ items, className = '' }) {
  return (
    <ul className={`flex flex-col gap-3 text-[15px] leading-normal md:text-[16px] ${className}`}>
      {items.map((t) => <li key={t} className="flex items-start gap-3"><Check /><span>{t}</span></li>)}
    </ul>
  )
}

/** Numbered dot used in step lists. First step red, the rest ink. */
export const Num = ({ n, size = 'md', dark = false }) => (
  <span className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${n === 1 ? 'bg-brand text-white' : dark ? 'bg-white text-ink' : 'bg-ink text-white'} ${size === 'sm' ? 'size-7 text-[13px]' : 'size-9'}`}>{n}</span>
)

export function Icon({ d, size = 22, stroke = '#EB473D' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
  )
}

/* ---------- forms ---------- */
const ctl = 'w-full rounded-xl border border-line bg-white px-3.5 py-3.5 text-[15px] text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/15'

const AUTO = { name: 'name', phone: 'tel', business: 'organization' }

export function Field({ label, name, placeholder, type = 'text', options, rows, required }) {
  let input
  if (options) {
    input = (
      <select name={name} required={required} defaultValue="" className={ctl}>
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    )
  } else if (rows) {
    input = <textarea name={name} rows={rows} placeholder={placeholder} required={required} className={`${ctl} resize-none`} />
  } else {
    const tel = type === 'tel'
    input = <input name={name} type={type} placeholder={placeholder} required={required} className={ctl} autoComplete={AUTO[name]}
      {...(tel ? { inputMode: 'tel', pattern: '[+0-9 ]{10,15}', title: 'A 10-digit mobile number, with or without +91' } : {})} />
  }
  return <label className="flex flex-col gap-1.5 text-[13px] font-medium">{label}{input}</label>
}

/**
 * A form that checks its fields but does not send anything yet: there is no backend.
 * On submit it says so plainly instead of pretending the message went through.
 */
export function Form({ id, title, sub, submit, note, big = false, children }) {
  const [done, setDone] = useState(false)
  return (
    <form id={id} onSubmit={(e) => { e.preventDefault(); setDone(true) }}
      className="flex scroll-mt-6 flex-col gap-4 rounded-[20px] border border-line bg-white p-[22px] md:p-9">
      <h2 className={`font-bold tracking-[-0.5px] ${big ? 'text-[26px] md:text-[34px] md:tracking-[-0.6px]' : 'text-[24px] md:text-[30px]'}`}>{title}</h2>
      {sub && <p className="-mt-2 text-[15px] text-muted">{sub}</p>}
      {children}
      <div><button type="submit" className="rounded-full bg-brand px-[26px] py-[15px] text-[16px] font-semibold text-white hover:bg-brand-dark md:text-[17px]">{submit}</button></div>
      {note && !done && <p className="text-[13px] text-muted">{note}</p>}
      <div role="status" aria-live="polite">
        {done && <p className="rounded-xl bg-tint px-4 py-3 text-[14px]">Online requests open soon. Until then, please call or WhatsApp the Vahanza team.</p>}
      </div>
    </form>
  )
}
