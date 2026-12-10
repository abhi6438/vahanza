import { Link } from 'react-router-dom'

const BTN = {
  red: 'bg-brand text-white border-brand hover:bg-brand-dark',
  dark: 'bg-ink text-white border-ink',
  outline: 'bg-white text-ink border-ink',
  light: 'bg-white text-ink border-white',
}

/** Pill button. Internal paths use the router; '#x' and http links stay plain anchors. */
export function Button({ to = '#', kind = 'red', size = 'md', className = '', children, ...rest }) {
  const cls = `inline-flex items-center justify-center rounded-full border-[1.5px] font-semibold transition-colors ${
    size === 'sm' ? 'px-5 py-2.5 text-[14px]' : 'px-[26px] py-[14px] text-[16px] md:text-[17px]'
  } ${BTN[kind]} ${className}`
  if (to.startsWith('/')) return <Link to={to} className={cls} {...rest}>{children}</Link>
  return <a href={to} className={cls} {...rest}>{children}</a>
}

export function Pill({ children }) {
  return (
    <span className="inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-white py-2.5 pl-4 pr-5 text-[15px] font-medium">
      <span className="size-2.5 rounded-full bg-brand" />
      {children}
    </span>
  )
}

export function Overline({ children, className = '' }) {
  return <p className={`text-[12px] font-semibold tracking-[1.2px] text-brand ${className}`}>{children}</p>
}

/** Section heading. Wrap the emphasised words in <Red>. */
export function H2({ children, dark = false, className = '' }) {
  return (
    <h2 className={`text-[40px] leading-[1.08] font-bold tracking-[-0.8px] md:text-[56px] md:tracking-[-1.5px] ${dark ? 'text-white' : 'text-ink'} ${className}`}>
      {children}
    </h2>
  )
}
export const Red = ({ children }) => <span className="text-brand">{children}</span>

export function Check({ color = '#EB473D', size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="11" fill={color} />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CheckList({ items, className = '' }) {
  return (
    <ul className={`flex flex-col gap-3 text-[15px] leading-normal md:text-[16px] ${className}`}>
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3"><Check /><span>{t}</span></li>
      ))}
    </ul>
  )
}

export const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const Chevron = ({ up = false }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
  </svg>
)

/** Dark dotted tile holding a small realistic UI card, with title and text below (the "Why Vahanza" pattern). */
export function ProofTile({ card, title, body, tall = false }) {
  return (
    <article className="flex min-w-0 flex-col gap-5">
      <div className={`dots-dark flex items-center justify-center rounded-[20px] px-6 py-6 ${tall ? 'min-h-[300px] md:min-h-[320px]' : 'min-h-[260px] md:min-h-[300px]'}`}>{card}</div>
      <div className="flex flex-col gap-2">
        <h3 className="text-[22px] leading-tight font-semibold text-white">{title}</h3>
        <p className="text-[15px] leading-normal text-inv-muted md:text-[16px]">{body}</p>
      </div>
    </article>
  )
}
