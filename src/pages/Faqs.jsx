import { useMemo, useState } from 'react'
import { Button, Red } from '../components/ui'
import { PageHero } from '../components/page'
import Faq from '../components/Faq'
import { ASK } from '../data/site'

export const FAQ_TOPICS = [
  ['general', 'General', [
    ['What is Vahanza?', 'Vahanza is a managed driver service for businesses and individuals. Cars, vans, buses and trucks, through one network.'],
    ['Is Vahanza a job portal?', 'No. You do not search through profiles. You tell us what you need, and our team finds the driver, agrees the terms with you and stays with you after the driver starts.'],
    ['Which vehicles do you cover?', 'Cars, vans, buses, trucks and trailers. JCB and other machines will be added after launch.'],
    ['Where can I book?', 'Rewa first, then Indore, Bhopal, Jabalpur and Gwalior. Delhi NCR, Mumbai, Pune, Hyderabad and Bengaluru are planned next.']]],
  ['booking', 'Booking', [
    ['How do I request a driver?', 'Choose your service, share your name, phone, city and vehicle, and the Vahanza team calls you back to confirm the details.'],
    ['Do I pay to send a request?', 'No. Sending a request is free. You decide after our team calls you.'],
    ['Do I need an app or an account?', 'No. You can request on the web. The Android and iOS apps are coming soon.'],
    ['How soon will you call me back?', '[CALLBACK TIME, e.g. within 2 working hours]. We call on the number you share.']]],
  ['business', 'For businesses', [
    ['What plans do businesses get?', 'Fixed monthly or yearly plans. Hours, pay and plan length are agreed on the call and written down before the driver starts.'],
    ['Can I book more than one driver?', 'Yes. Tell us how many drivers you need and for which vehicles and routes.'],
    ['Who do I talk to after the driver starts?', 'One Vahanza team, with a named person for your account. You do not have to deal with each driver yourself.'],
    ['What if a driver is absent?', 'Tell us, and we send a trained replacement the same working day, so your vehicle does not sit idle.']]],
  ['individual', 'For individuals', [
    ['Can I book a driver for just one day?', 'Yes. You can book by the hour, by the day or for a single trip.'],
    ['Can I book a driver for an outstation trip?', 'Yes. Tell us where you are going and for how many days when we call.'],
    ['Do I have to sign a contract?', 'No. On demand bookings have no contract. You pay only for what you use.'],
    ['Whose car does the driver drive?', 'Yours. You give the vehicle, and Vahanza gives you the driver.']]],
  ['drivers', 'Drivers', [
    ['How do you check drivers?', 'Every driver goes through a licence check, an ID and address check, a driving test and a past employer reference before placement.'],
    ['What if I am not happy with my driver?', 'Tell our team. We talk to you, and if needed we send a different driver.'],
    ['I am a driver. How do I join Vahanza?', 'Driver sign-up opens soon. Until then, contact us and leave your name, phone and city.']]],
  ['payments', 'Payments', [
    ['How much does a driver cost?', 'It depends on the vehicle, the hours and how long you need the driver. Our team tells you the rate on the call, and it is written in your terms before the driver starts.'],
    ['How do I pay?', 'You pay Vahanza, and Vahanza pays the driver on time. There is no cash to hand over to drivers.'],
    ['Are there any hidden charges?', 'No. Everything is agreed in writing before day one. You do not pay for anything you did not agree to.']]],
]

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
)

export default function Faqs() {
  const [topic, setTopic] = useState('general')
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const items = useMemo(() => {
    if (term) return FAQ_TOPICS.flatMap(([, , list]) => list).filter(([a, b]) => (a + ' ' + b).toLowerCase().includes(term))
    return FAQ_TOPICS.find(([id]) => id === topic)[2]
  }, [topic, term])

  return (
    <>
      <PageHero trail={[['FAQs']]} pill="FAQs" title={<>Frequently asked <Red>questions</Red></>}
        sub="Straight answers about booking, drivers, payments and where we start. Pick a topic below.">
        <label className="flex w-full max-w-[620px] items-center gap-3 rounded-full border border-line bg-white px-4 py-3 md:px-5 md:py-3.5">
          <SearchIcon />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a question, like 'replacement' or 'payment'"
            aria-label="Search questions" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none md:text-[16px]" />
        </label>
      </PageHero>

      <section className="page-x pt-6 pb-10 md:pt-12 md:pb-[72px]">
        <div className="wrap flex flex-col gap-6 md:flex-row md:items-start md:gap-14">
          <nav aria-label="FAQ topics" className="flex flex-col gap-3 md:sticky md:top-6 md:w-[260px] md:shrink-0">
            <p className="hidden text-[12px] font-semibold tracking-[1.2px] text-muted md:block">TOPICS</p>
            <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {FAQ_TOPICS.map(([id, label]) => {
                const on = !term && id === topic
                return (
                  <button key={id} onClick={() => { setTopic(id); setQ('') }} aria-pressed={on}
                    className={`shrink-0 rounded-full border px-3.5 py-2.5 text-[14px] font-medium md:px-4 md:text-[15px] ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}`}>
                    {label}
                  </button>
                )
              })}
            </div>
          </nav>
          <div className="min-w-0 flex-1">
            {term && <p className="mb-3 text-[14px] text-muted">{items.length} {items.length === 1 ? 'answer' : 'answers'} for “{q.trim()}”</p>}
            {items.length ? <Faq key={topic + term} items={items} /> : <p className="rounded-2xl bg-soft p-6 text-[15px] text-muted">No question matches that. Try another word, or ask our team.</p>}
          </div>
        </div>
      </section>

      <section className="page-x pb-12 md:pb-24">
        <div className="wrap flex flex-col items-start gap-3.5 rounded-[20px] bg-ink p-6 text-white md:flex-row md:items-center md:justify-between md:px-12 md:py-10">
          <div className="flex flex-col gap-2">
            <p className="text-[26px] font-bold tracking-[-0.4px] md:text-[32px] md:tracking-[-0.6px]">Still have a question?</p>
            <p className="text-[15px] text-inv-muted md:text-[16px]">Send a request. It is free, and our team calls you back to answer it.</p>
          </div>
          <Button to={ASK}>Request a driver</Button>
        </div>
      </section>
    </>
  )
}
