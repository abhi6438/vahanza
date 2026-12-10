import team from '../assets/hero-team.webp'
import { Button, Check, ProofTile, Red } from '../components/ui'
import { ContactCard, TermsCard, ReplaceCard, VerifiedCard, PayCard } from '../components/cards'
import { Bullets, Icon, PageHero, Section, SectionHead } from '../components/page'
import { ASK } from '../data/site'

const PROBLEMS = [
  ['Drivers leave without notice', 'Your vehicle stands idle and the work stops.', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6"/><path d="M16 16l5 5M21 16l-5 5"/>'],
  ['No way to check', "You don't know the driver's licence, record or history.", '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.5"/><path d="M14 10h4M14 14h3"/>'],
  ['Unclear terms', 'Pay, leave and duties are agreed verbally, so disputes follow.', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>'],
]
const PROMISES = [
  [<ContactCard />, 'One point of contact', 'One team to plan, book and manage all your drivers.'],
  [<TermsCard />, 'Clear terms', 'Period, pay and duties agreed in writing before the driver starts.'],
  [<ReplaceCard />, 'Replacement support', 'If a driver is absent or leaves, we send a replacement.'],
  [<VerifiedCard items={['Licence verified', 'ID and address checked', 'Driving test passed']} />, 'Verified drivers', 'Licence and ID checked before anyone is placed.'],
  [<PayCard />, 'Payments through Vahanza', 'Owners pay the platform and drivers get paid on time. No cash confusion.'],
]
const OWNERS = ['A driver for a month, a year or a custom period', 'A replacement when someone is absent', 'One bill, one contact']
const DRIVERS = ['Steady work with clear terms', 'Pay on time, through Vahanza', 'Respect and fair duties, agreed up front', 'Jobs near your city']
const CHECKS = ['Licence check', 'ID and address check', 'Driving test', 'Past employer reference', 'Onboarding']
const COMPARE = [['Verified driver', 'Sometimes', 'No'], ['Written terms', 'Rarely', 'No'], ['Replacement if absent', 'Rarely', 'No'], ['One point of contact', 'Yes', 'No'], ['Payment record', 'Cash', 'No']]

export default function Why() {
  return (
    <>
      <PageHero trail={[['Why Vahanza']]} pill="Why Vahanza" title={<>One team behind <br className="hidden md:block" />every driver.</>}
        sub="Vahanza connects vehicle owners and companies with verified drivers, and stays with you after the driver starts."
        side={<img src={team} alt="The Vahanza team in red uniforms" width="1076" height="804" fetchPriority="high" className="block h-auto w-full max-w-[560px]" />}>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button to={ASK}>Request a driver</Button><Button to="/how-it-works" kind="outline">See how it works</Button>
        </div>
      </PageHero>

      <Section>
        <SectionHead over="THE PROBLEM" title={<>Finding a good driver <Red>shouldn&apos;t be this hard.</Red></>} />
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {PROBLEMS.map(([t, d, p]) => (
            <div key={t} className="flex flex-col gap-2 rounded-2xl bg-soft p-[22px] md:gap-3 md:rounded-[20px] md:p-8">
              <Icon d={p} size={36} stroke="#EB473D" />
              <h3 className="text-[19px] font-semibold md:text-[22px]">{t}</h3>
              <p className="text-[15px] leading-normal text-muted md:text-[16px]">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="ink">
        <SectionHead dark over="WHAT VAHANZA DOES" title={<>We find the driver <br className="hidden md:block" />and stay with you.</>}
          right={<p className="max-w-[400px] text-[15px] leading-normal text-inv-muted md:text-[16px]">You talk to one team. We find the driver, agree the terms and cover you if anything changes.</p>} />
        <div className="grid gap-8 md:grid-cols-2 md:gap-6 lg:grid-cols-3 md:[&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
          {PROMISES.map(([card, t, d]) => <ProofTile key={t} card={card} title={t} body={d} />)}
        </div>
      </Section>

      <Section tone="tint">
        <SectionHead center over="FOR BOTH SIDES" title={<>Good for owners. <Red>Good for drivers.</Red></>} />
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {[['For owners and companies', OWNERS, <Button to={ASK} key="o">Request a driver</Button>],
            ['For drivers', DRIVERS, <Button to={ASK} kind="dark" key="d">Join as a driver</Button>]].map(([t, items, cta]) => (
            <div key={t} className="flex flex-col items-start gap-4 rounded-2xl bg-white p-6 md:gap-5 md:rounded-[20px] md:p-10">
              <h3 className="text-[21px] font-semibold md:text-[28px]">{t}</h3>
              <Bullets items={items} />
              <div className="mt-2 flex w-full flex-col sm:w-auto">{cta}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead center over="DRIVER CHECKS" title={<>How we check <Red>every driver</Red></>} sub={<span className="hidden md:inline">Every driver goes through these steps before placement.</span>} />
        <ol className="grid gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {CHECKS.map((s, i) => (
            <li key={s} className="flex items-center gap-3.5 rounded-[14px] border border-line px-5 py-4 md:flex-col md:items-start md:gap-2.5 md:rounded-[20px] md:p-6">
              <span className="shrink-0 text-[13px] font-semibold tracking-[1.2px] whitespace-nowrap text-brand md:text-[12px]"><span className="md:hidden">0{i + 1}</span><span className="hidden md:inline">STEP {i + 1}</span></span>
              <span className="text-[16px] font-semibold md:text-[20px]">{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      <section className="page-x pb-12 md:pb-24">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-6 md:gap-10">
          <h2 className="text-[32px] leading-[1.08] font-bold tracking-[-0.8px] md:text-center md:text-[56px] md:tracking-[-1.5px]">Vahanza vs. <Red>the usual way</Red></h2>
          {/* Phones: the design's compact 3-column version, so the Vahanza column is always visible */}
          <div className="overflow-hidden rounded-2xl border border-line text-[14px] md:hidden">
            <div className="grid grid-cols-3 gap-2 bg-soft px-4 py-3 font-semibold"><span /><span className="text-muted">Usual way</span><span className="text-brand">Vahanza</span></div>
            {COMPARE.map(([a, b]) => (
              <div key={a} className="grid grid-cols-3 gap-2 border-t border-line px-4 py-3"><span>{a}</span><span className="text-muted">{b}</span><span className="inline-flex items-center gap-1.5 font-semibold"><Check size={16} />Yes</span></div>
            ))}
          </div>
          <div className="hidden overflow-x-auto rounded-2xl border border-line md:block md:rounded-[20px]">
            <table className="w-full min-w-[560px] border-collapse text-left text-[14px] md:text-[16px]">
              <thead className="bg-soft">
                <tr><th className="px-4 py-4 md:px-6"><span className="sr-only">Feature</span></th><th className="px-4 py-4 font-semibold text-muted md:px-6">Local agent</th><th className="px-4 py-4 font-semibold text-muted md:px-6">Online job listing</th><th className="px-4 py-4 font-semibold text-brand md:px-6">Vahanza</th></tr>
              </thead>
              <tbody>
                {COMPARE.map(([a, b, c]) => (
                  <tr key={a} className="border-t border-line">
                    <td className="px-4 py-4 font-medium md:px-6">{a}</td><td className="px-4 py-4 text-muted md:px-6">{b}</td><td className="px-4 py-4 text-muted md:px-6">{c}</td>
                    <td className="px-4 py-4 md:px-6"><span className="inline-flex items-center gap-2 font-semibold"><Check size={18} />Yes</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
