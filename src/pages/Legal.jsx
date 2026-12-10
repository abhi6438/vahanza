import { Link } from 'react-router-dom'
import { PageHero } from '../components/page'

// Draft templates. Text in [BRACKETS] still needs real details, and a lawyer must review before launch.
export const LEGAL = {
  privacy: ['Privacy Policy', 'How Vahanza collects, uses and protects your information.', [
    ['Who we are', 'Vahanza is operated by [COMPANY LEGAL NAME], [REGISTERED ADDRESS], India. In this policy, "we" means Vahanza and "you" means anyone who uses our website, apps or services.'],
    ['What we collect', 'When you request a driver: your name, phone number, city, vehicle type and the details you share on the call. When you work with us as a driver: your name, phone, address, licence and ID details, and the results of our checks. When you use the website: basic technical data such as device type and pages visited.'],
    ['Why we use it', 'To call you back, arrange and manage your driver, check drivers before placement, handle payments, send receipts, answer questions and keep the service safe. We do not sell your information.'],
    ['Who we share it with', 'With the driver or customer you are matched with, only what is needed for the job (for example, name and phone). With service providers who help us run Vahanza, such as hosting, messaging and payments, under contract. With authorities when the law requires it.'],
    ['How long we keep it', 'For as long as you use Vahanza and for [RETENTION PERIOD] after that, unless the law requires longer, for example for tax records.'],
    ['How we protect it', 'Access is limited to the team members who need it. Data is stored with [HOSTING PROVIDER] using industry security measures.'],
    ['Your rights', 'You can ask to see, correct or delete your information, or withdraw consent, under the Digital Personal Data Protection Act, 2023. Write to the Grievance Officer below. We reply within [RESPONSE TIME].'],
    ['Cookies', 'The website uses cookies that are needed for it to work, and [ANALYTICS TOOL, if any] to understand how pages are used.'],
    ['Grievance Officer', '[NAME], [EMAIL], [PHONE], [ADDRESS].'],
    ['Changes to this policy', 'If we change this policy, we update the date at the top of this page. For major changes, we tell you by SMS or WhatsApp.']]],
  terms: ['Terms of Use', "The rules for using Vahanza's website and driver service.", [
    ['About Vahanza', 'Vahanza, operated by [COMPANY LEGAL NAME], connects vehicle owners and businesses with drivers, and manages the arrangement after the driver starts.'],
    ['Requests and bookings', 'Sending a request is free and does not create a booking. A booking starts only when our team has called you and you have agreed the details: vehicle, period, hours, pay and start date.'],
    ['Plans and pricing', 'Individuals can book by the hour, day or trip. Businesses can take a monthly or yearly plan. The rate is agreed on the call and confirmed in writing before the driver starts.'],
    ['Payments', 'All payments go through Vahanza. Do not pay drivers directly. Vahanza pays drivers for the work they do through the service.'],
    ['Your responsibilities', 'Keep your vehicle roadworthy, insured and with valid documents. Give the driver clear duties and safe working hours as agreed. Tell us about any problem quickly.'],
    ['Drivers and replacement', 'We check drivers before placement. If a driver is absent, we send a replacement the same working day where possible. If we cannot, you do not pay for that day.'],
    ['Cancellations and refunds', 'Cancellations and refunds follow our Refund Policy.'],
    ['Limits of liability', "[TO BE WRITTEN WITH A LAWYER: limits of Vahanza's responsibility for vehicle damage, accidents, fines and losses, and how claims are handled.]"],
    ['Governing law', 'These terms follow the laws of India. Disputes go to the courts of [CITY], Madhya Pradesh.'],
    ['Changes to these terms', 'We may update these terms. The date at the top shows the latest version. Using Vahanza after a change means you accept it.']]],
  refund: ['Refund Policy', 'When you can cancel, and how refunds work.', [
    ['Requests are free', 'Sending a request costs nothing, so there is nothing to refund before a booking is agreed.'],
    ['On demand bookings', 'Cancel at least [X HOURS] before the start time for a full refund. Cancellations after that may be charged [CANCELLATION FEE].'],
    ['Monthly and yearly plans', 'Give [NOTICE PERIOD] notice to end a plan. You pay for the days worked until the end of the notice period. Any advance paid for days after that is refunded.'],
    ['If the driver does not come', 'Tell us, and we send a replacement the same working day where possible. If we cannot, you do not pay for that day.'],
    ['If you are not happy', 'Tell our team within [X DAYS]. We look into it and, if we did not deliver what was agreed, we refund the affected amount.'],
    ['How refunds are paid', 'Refunds go back to the original payment method within [X WORKING DAYS] after we approve them.'],
    ['How to ask for a refund', 'Call [PHONE NUMBER] or write to [EMAIL ADDRESS] with your name, phone number and booking details.']]],
}

function Others({ current }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(LEGAL).map(([k, [t]]) => (
        <Link key={k} to={`/${k}`} aria-current={k === current ? 'page' : undefined}
          className={`rounded-full border px-4 py-2.5 text-[14px] font-medium ${k === current ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{t}</Link>
      ))}
    </div>
  )
}

export default function Legal({ page }) {
  const [title, sub, secs] = LEGAL[page]
  return (
    <>
      <PageHero trail={[[title]]} pill="Legal" title={title} sub={sub}>
        <p className="text-[14px] text-muted">Last updated: [DATE]</p>
      </PageHero>
      <section className="page-x pt-7 pb-12 md:pt-14 md:pb-24">
        <div className="wrap flex flex-col gap-5 md:flex-row md:items-start md:gap-16">
          <nav aria-label="On this page" className="flex flex-col gap-0.5 md:sticky md:top-24 md:w-[280px] md:shrink-0">
            <p className="mb-2 hidden text-[12px] font-semibold tracking-[1.2px] text-muted md:block">ON THIS PAGE</p>
            <div className="hidden flex-col md:flex">
              {secs.map(([t], k) => <a key={t} href={`#s${k + 1}`} className="py-1.5 text-[14px] text-muted hover:text-ink">{k + 1}. {t}</a>)}
            </div>
            <p className="mt-6 mb-2 hidden text-[12px] font-semibold tracking-[1.2px] text-muted md:block">OTHER POLICIES</p>
            <Others current={page} />
          </nav>
          <div className="flex min-w-0 max-w-[760px] flex-1 flex-col gap-5">
            <div className="flex items-start gap-3 rounded-[14px] border border-blush bg-tint px-[18px] py-3.5">
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand" />
              <p className="text-[14px] leading-normal"><b>Draft for legal review.</b> Text in [BRACKETS] still needs real details. Have a lawyer check this page before launch.</p>
            </div>
            <div>
              {secs.map(([t, txt], k) => (
                <section key={t} id={`s${k + 1}`} className="flex scroll-mt-6 flex-col gap-2.5 border-t border-line py-[18px] md:py-6">
                  <h2 className="text-[20px] font-semibold md:text-[24px]">{k + 1}. {t}</h2>
                  <p className="text-[16px] leading-[1.7] text-[#3a3a3a]">{txt}</p>
                </section>
              ))}
            </div>
            <p className="hidden text-[15px] text-muted md:block">Questions about this page? <Link to="/contact" className="font-semibold text-brand">Contact us</Link>.</p>
          </div>
        </div>
      </section>
    </>
  )
}
