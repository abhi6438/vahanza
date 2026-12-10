import { useId, useState } from 'react'

const Plus = ({ open }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EB473D" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
    {open ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
  </svg>
)

/** Accordion. items: [question, answer][]. One open at a time; the first starts open. */
export default function Faq({ items, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen)
  const uid = useId()
  return (
    <div className="flex flex-col gap-3">
      {items.map(([q, a], i) => (
        <div key={q} className="rounded-2xl border border-line bg-white">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} aria-controls={`${uid}-${i}`}
            className="flex w-full items-center justify-between gap-4 px-[22px] py-5 text-left text-[16px] md:text-[18px]">
            {q}<Plus open={open === i} />
          </button>
          {open === i && <p id={`${uid}-${i}`} className="px-[22px] pb-5 text-[15px] leading-relaxed text-muted">{a}</p>}
        </div>
      ))}
    </div>
  )
}
