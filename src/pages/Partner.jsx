import team from '../assets/hero-team.webp'
import driverFleet from '../assets/driver-fleet.webp'
import driverTruck from '../assets/driver-truck.webp'
import driverPersonal from '../assets/driver-personal.webp'
import { Button, Red } from '../components/ui'
import { Bullets, Field, Form, Num, PageHero, Section, SectionHead } from '../components/page'
import { ALL_CITIES } from '../data/site'

const TYPES = [
  ['Fleet and company partners', 'You run cars, vans, buses or trucks and need drivers every month.', ['Monthly or yearly contracts', 'One named contact for your fleet', 'Replacement the same working day'], driverFleet],
  ['Driver supply partners', 'You train or employ drivers: driving schools, agencies and transport groups.', ['Regular placement for your drivers', 'Clear terms and pay through Vahanza', 'Driver checks done by our team'], driverTruck],
  ['Local business partners', 'You meet vehicle owners every day and want to refer them to us.', ['Simple referral process', 'Terms agreed in writing', '[REFERRAL TERMS, if any]'], driverPersonal],
]
const STEPS = [['Tell us about your business', 'Fill the form below. It takes two minutes.'], ['We call you', 'Our partner team talks through what you need.'], ['We agree terms in writing', 'Everything is written down before we start.']]

export default function Partner() {
  return (
    <>
      <PageHero trail={[['Partner with us']]} pill="Partner with us" title={<>Grow with <br className="hidden md:block" />One Network.</>}
        sub="Vahanza connects vehicle owners with drivers. If you run a fleet, train drivers or meet vehicle owners every day, let us work together."
        side={<img src={team} alt="The Vahanza team in uniform" width="1076" height="804" loading="lazy" className="hidden w-full max-w-[480px] lg:block" />}>
        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center md:gap-4">
          <Button to="#partner-form">Become a partner</Button><p className="text-[14px] text-muted">No fee to apply.</p>
        </div>
      </PageHero>

      <Section>
        <SectionHead over="WHO WE WORK WITH" title={<>Three ways <Red>to partner.</Red></>} />
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {TYPES.map(([t, d, pts, img]) => (
            <div key={t} className="flex flex-col overflow-hidden rounded-[20px] border border-line bg-white">
              <img src={img} alt="" loading="lazy" className="h-[180px] w-full object-cover object-[50%_25%] md:h-[200px]" />
              <div className="flex flex-col gap-2.5 p-5 md:p-[26px]">
                <h3 className="text-[21px] font-semibold">{t}</h3>
                <p className="text-[15px] leading-normal text-muted">{d}</p>
                <Bullets items={pts} className="mt-1 !text-[15px]" />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="ink">
        <SectionHead dark over="HOW IT WORKS" title="From form to first day." />
        <div className="grid gap-5 md:grid-cols-3 md:gap-8">
          {STEPS.map(([t, d], k) => (
            <div key={t} className="flex items-start gap-3.5"><Num n={k + 1} dark /><div><p className="text-[18px] font-semibold">{t}</p><p className="text-[15px] leading-normal text-inv-muted">{d}</p></div></div>
          ))}
        </div>
        <p className="border-t border-[#3a3a3a] pt-5 text-[15px] text-inv-muted">We are starting in Rewa, then Indore, Bhopal, Jabalpur and Gwalior. Partners in these cities are first in line.</p>
      </Section>

      <section className="bg-tint page-x py-12 md:py-24">
        <div className="mx-auto max-w-[880px]">
          <Form id="partner-form" big title="Become a partner" sub="No fee to apply. Our partner team calls you back." submit="Send partner request">
            <div className="grid gap-3.5 md:grid-cols-2">
              <Field label="Your name" name="name" placeholder="Full name" required />
              <Field label="Phone" name="phone" type="tel" placeholder="+91" required />
              <Field label="Business name" name="business" placeholder="Company or school name" />
              <Field label="City" name="city" placeholder="Choose your city" options={ALL_CITIES} />
            </div>
            <Field label="Partner type" name="type" placeholder="Fleet, driver supply or local business" options={TYPES.map(([t]) => t)} required />
            <Field label="Tell us more" name="more" placeholder="How many vehicles or drivers? Which routes?" rows={4} />
          </Form>
        </div>
      </section>
    </>
  )
}
