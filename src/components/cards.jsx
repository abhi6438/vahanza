// Small realistic UI cards that sit on the dark dotted tiles ("show the artifact, not an icon").
import { Check } from './ui'

export const Card = ({ children }) => (
  <div className="flex w-full max-w-[300px] flex-col gap-2.5 rounded-[14px] bg-white p-3.5 text-[13px] text-ink">{children}</div>
)
export const Avatar = ({ initials, bg = '#16202E' }) => (
  <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white" style={{ background: bg }}>{initials}</span>
)
export const Tag = ({ children, tone = 'green' }) => (
  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone === 'green' ? 'bg-success-bg text-success' : 'bg-soft text-muted'}`}>{children}</span>
)
export const Row = ({ k, v, last }) => (
  <div className={`flex justify-between gap-2 py-[7px] ${last ? '' : 'border-b border-line'}`}><span className="text-muted">{k}</span><span className="font-semibold">{v}</span></div>
)
const Dot = () => <span className="size-2.5 shrink-0 rounded-full bg-brand" />

export const ContactCard = () => (
  <Card>
    <div className="flex items-center gap-2.5"><Avatar initials="VT" bg="#EB473D" /><div className="flex-1"><p className="font-semibold">Your Vahanza team</p><p className="text-[12px] text-muted">Account manager · Rewa</p></div><Tag>Online</Tag></div>
    <p className="rounded-[10px] bg-soft px-3 py-2">Need 2 more drivers for the Bhopal route from Monday?</p>
    <p className="self-end rounded-[10px] bg-ink px-3 py-2 text-white">Done. Same plan, starting Monday.</p>
  </Card>
)

export const TermsCard = () => (
  <Card>
    <div className="flex items-center justify-between"><p className="font-semibold">Plan summary</p><Tag tone="gray">PDF</Tag></div>
    <div><Row k="Service" v="Truck & Trailer" /><Row k="Plan" v="Monthly · Fixed" /><Row k="Hours" v="8 hours a day" /><Row k="Replacement" v={<span className="text-success">Included</span>} last /></div>
    <p className="text-[12px] text-muted">Everything agreed up front, in writing.</p>
  </Card>
)

export const ReplaceCard = () => (
  <Card>
    <p className="flex items-center gap-2 rounded-[10px] bg-tint px-3 py-2"><Dot /><span><b>Ravi K.</b> is unwell today.</span></p>
    <p className="text-center text-muted">↓</p>
    <div className="flex flex-col gap-2 rounded-[10px] border border-line p-2.5">
      <p className="text-[12px] font-semibold text-success">Replacement assigned</p>
      <div className="flex items-center gap-2.5"><Avatar initials="SM" /><div className="flex-1"><p className="font-semibold">Suresh M.</p><p className="text-[12px] text-muted">Arriving 8:30 AM</p></div><span className="rounded-full bg-brand px-3 py-1 text-[12px] font-semibold text-white">Call</span></div>
    </div>
  </Card>
)

export const VerifiedCard = ({ items = ['Licence verified', 'Background checked', 'Route experience'] }) => (
  <Card>
    <div className="flex items-center gap-2.5"><Avatar initials="SM" /><div className="flex-1"><p className="font-semibold">Suresh M.</p><p className="text-[12px] text-muted">Truck & Trailer · 9 yrs</p></div><Tag>Cleared</Tag></div>
    <div className="flex flex-col gap-2 rounded-[10px] bg-soft p-2.5">{items.map((t) => <p key={t} className="flex items-center gap-2"><Check color="#1E7B3A" size={16} />{t}</p>)}</div>
    <p className="text-[12px] text-muted">Checked before the name reaches you.</p>
  </Card>
)

export const TodayCard = ({ title = 'Today · Fleet 03', note = true }) => (
  <Card>
    <div className="flex items-center justify-between gap-2"><p className="font-semibold">{title}</p><Tag>On track</Tag></div>
    {[['8:05 AM', 'Absence reported', true], ['9:20 AM', 'Replacement assigned', true], ['10:00 AM', 'On site, work resumes', false]].map(([t, e, done]) => (
      <div key={t} className="flex items-center gap-2.5">
        {done ? <Check size={18} /> : <span className="size-[18px] shrink-0 rounded-full border-2 border-line" />}
        <span className="w-[58px] shrink-0 text-muted">{t}</span><span className={done ? 'font-semibold' : ''}>{e}</span>
      </div>
    ))}
    {note && <p className="border-t border-line pt-2 text-[12px] text-muted">Same working day, every time.</p>}
  </Card>
)

export const AgreementCard = () => (
  <Card>
    <div className="flex items-center justify-between"><p className="font-semibold">Service agreement</p><Tag tone="gray">PDF</Tag></div>
    <div><Row k="Hours" v="8 hours a day" /><Row k="Rate" v="Agreed · fixed" /><Row k="Replacement" v="Included" last /></div>
    <p className="flex items-center gap-2 rounded-[10px] border border-line px-2.5 py-2 font-semibold">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></svg>
      Signed by both sides before day one
    </p>
  </Card>
)

export const ManagerCard = () => (
  <Card>
    <div className="flex items-center gap-2.5"><Avatar initials="PS" bg="#EB473D" /><div><p className="font-semibold">Priya S.</p><p className="text-[12px] text-muted">Your account manager · Rewa</p></div></div>
    <p className="rounded-[10px] bg-soft p-2.5">Handles all 6 of your vehicles. Same person every time you call.</p>
    <div className="flex gap-2"><span className="flex-1 rounded-full bg-brand py-2 text-center text-[12px] font-semibold text-white">Call Priya</span><span className="rounded-full border border-line px-3.5 py-2 text-[12px] font-semibold">Message</span></div>
    <p className="text-[11px] text-muted">Usually replies within 10 minutes.</p>
  </Card>
)

export const PayCard = () => (
  <Card>
    <div className="flex items-center justify-between"><p className="font-semibold">December · Fleet 03</p><Tag>Paid</Tag></div>
    <div><Row k="Invoice" v="Paid to Vahanza" /><Row k="Driver pay" v={<span className="text-success">Paid on time</span>} /><Row k="Receipt" v="Sent by email" last /></div>
    <p className="text-[12px] text-muted">One bill. No cash with drivers.</p>
  </Card>
)

export const FreeRequestCard = () => (
  <Card>
    <div className="flex items-center justify-between"><p className="font-semibold">Your request</p><Tag>Sent</Tag></div>
    <div><Row k="Vehicle" v="Personal car" /><Row k="City" v="Rewa" /><Row k="Payment now" v={<span className="text-success">None</span>} /><Row k="Account needed" v={<span className="text-success">No</span>} last /></div>
    <p className="text-[12px] text-muted">You only decide after the call.</p>
  </Card>
)

export const CityLeadCard = ({ city }) => (
  <Card>
    <div className="flex items-center gap-2.5"><Avatar initials="CL" bg="#EB473D" /><div className="flex-1"><p className="font-semibold">[NAME], City lead</p><p className="text-[12px] text-muted">Vahanza · {city}</p></div><Tag>Your contact</Tag></div>
    <div className="flex flex-col gap-1.5 rounded-[10px] bg-soft p-2.5">
      {['Takes your request call', 'Finds and checks your driver', 'Sends a replacement if needed'].map((t) => <p key={t} className="flex items-center gap-2"><Check color="#1E7B3A" size={16} />{t}</p>)}
    </div>
    <div className="flex gap-2"><span className="flex-1 rounded-full bg-brand py-2 text-center text-[12px] font-semibold text-white">Call</span><span className="flex-1 rounded-full border border-line py-2 text-center text-[12px] font-semibold">Message</span></div>
  </Card>
)
