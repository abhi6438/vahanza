import { Link } from 'react-router-dom'
import logoInverse from '../assets/logo-inverse.svg'
import { FOOTER_COLS } from '../data/site'

const SOCIAL = [
  ['Instagram', <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="#fff" stroke="none" /></>],
  ['LinkedIn', <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>],
  ['YouTube', <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5v5l4.5-2.5z" fill="#fff" /></>],
]

export default function Footer() {
  return (
    <footer className="bg-ink text-white page-x pt-12 pb-9 md:pt-16 md:pb-10">
      <div className="wrap flex flex-col gap-9 md:gap-14">
        <div className="flex flex-col items-start gap-4 rounded-[20px] bg-brand p-6 md:flex-row md:items-center md:justify-between md:px-12">
          <p className="text-[26px] leading-tight font-semibold tracking-[-0.3px] md:text-[32px]">One Network. Endless Possibilities.</p>
          <Link to="/partner" className="shrink-0 whitespace-nowrap rounded-full bg-white px-6 py-3.5 text-[16px] font-semibold text-ink md:text-[17px]">Partner with us</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:flex md:flex-wrap">
          <div className="col-span-2 flex flex-col gap-3.5 md:flex-[1_1_220px]">
            <img src={logoInverse} alt="Vahanza" className="h-10 self-start" />
            <p className="max-w-[220px] text-[15px] leading-normal text-inv-muted">Drivers for businesses and individuals.</p>
          </div>
          {FOOTER_COLS.map((c) => (
            <nav key={c.title} aria-label={c.title} className="flex flex-col gap-1.5 md:w-[170px]">
              <p className="mb-1.5 text-[22px] font-semibold">{c.title}</p>
              {c.links.map(([t, to]) => <Link key={t} to={to} className="py-1 text-[15px] text-inv-muted hover:text-white">{t}</Link>)}
            </nav>
          ))}
        </div>
        <div className="flex flex-col gap-4 border-t border-[#3a3a3a] pt-6 md:flex-row md:items-center md:justify-between">
          <div className="-ml-3 flex gap-1">
            {SOCIAL.map(([n, p]) => (
              <span key={n} role="img" aria-label={`Vahanza on ${n}, coming soon`} title={`${n}: coming soon`} className="flex size-11 items-center justify-center opacity-70">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>
              </span>
            ))}
          </div>
          <p className="text-[14px] text-inv-muted">© {new Date().getFullYear()} Vahanza. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
