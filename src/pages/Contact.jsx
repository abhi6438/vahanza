import { Link } from 'react-router-dom'
import team from '../assets/hero-team.webp'
import { Arrow, Button } from '../components/ui'
import { Field, Form, Icon, PageHero } from '../components/page'
import { ALL_CITIES } from '../data/site'

const WAYS = [
  ['<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 'Call us', '[PHONE NUMBER]', '[HOURS, e.g. Mon–Sat, 9 AM – 7 PM]'],
  ['<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/>', 'WhatsApp', '[WHATSAPP NUMBER]', 'Message any time. We reply in working hours.'],
  ['<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', 'Email', '[EMAIL ADDRESS]', 'For partners, drivers and press.'],
  ['<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', 'Rewa office', '[OFFICE ADDRESS], Rewa, Madhya Pradesh', 'Visits by appointment.'],
]
const OTHER = [['Partner with Vahanza', 'Fleets, driver schools and agencies', '/partner'], ['I am a driver', 'Driver sign-up opens soon', '#message'], ['Questions about booking', 'Read the FAQs', '/faqs']]

export default function Contact() {
  return (
    <>
      <PageHero trail={[['Contact']]} pill="Contact us" title={<>Talk to the <br className="hidden md:block" />Vahanza team.</>}
        sub="Our team is in Rewa. Call, message or write to us. For a driver, send a request and we call you back."
        side={<img src={team} alt="The Vahanza team in uniform" width="1076" height="804" loading="lazy" className="hidden w-full max-w-[480px] lg:block" />} />

      <section className="page-x pt-10 md:pt-[72px]">
        <div className="wrap flex flex-col gap-5 md:gap-8">
          <div className="dots-dark flex flex-col items-start gap-4 rounded-[20px] p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
            <div className="flex flex-col gap-1.5">
              <p className="text-[22px] font-bold md:text-[26px]">Need a driver?</p>
              <p className="text-[15px] text-inv-muted">The fastest way is a request. It is free, and our team calls you back.</p>
            </div>
            <Button to="#message">Request a driver</Button>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {WAYS.map(([d, t, v, n]) => (
              <div key={t} className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-5 md:p-[26px]">
                <span className="flex size-11 items-center justify-center rounded-full bg-tint"><Icon d={d} /></span>
                <h2 className="mt-1.5 text-[19px] font-semibold">{t}</h2>
                <p className="text-[16px] font-semibold break-words">{v}</p>
                <p className="text-[14px] leading-normal text-muted">{n}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-x pt-10 pb-12 md:pt-[72px] md:pb-24">
        <div className="wrap flex flex-col gap-7 lg:flex-row lg:items-start lg:gap-12">
          <div className="min-w-0 lg:flex-[1_1_460px]">
            <Form id="message" title="Send us a message" submit="Send message" note="We reply on the phone number you share.">
              <div className="grid gap-3.5 md:grid-cols-2">
                <Field label="Name" name="name" placeholder="Your full name" required />
                <Field label="Phone" name="phone" type="tel" placeholder="+91" required />
              </div>
              <div className="grid gap-3.5 md:grid-cols-2">
                <Field label="Topic" name="topic" placeholder="Choose a topic" options={['Request a driver', 'Fleet or business plan', 'I am a driver', 'Partnership', 'Something else']} required />
                <Field label="City" name="city" placeholder="Choose your city" options={ALL_CITIES} />
              </div>
              <Field label="Message" name="message" placeholder="How can we help? Vehicle, how many drivers, for how long." rows={4} />
            </Form>
          </div>
          <div className="flex min-w-0 flex-col gap-3.5 lg:flex-[1_1_360px]">
            <h2 className="text-[20px] font-semibold">Looking for something else?</h2>
            {OTHER.map(([t, d, to]) => {
              const cls = 'flex items-center justify-between gap-3 rounded-2xl border border-line px-[18px] py-4 hover:border-ink'
              const inner = <><span className="flex flex-col gap-0.5"><span className="text-[16px] font-semibold">{t}</span><span className="text-[14px] text-muted">{d}</span></span><Arrow /></>
              return to.startsWith('#') ? <a key={t} href={to} className={cls}>{inner}</a> : <Link key={t} to={to} className={cls}>{inner}</Link>
            })}
          </div>
        </div>
      </section>
    </>
  )
}
