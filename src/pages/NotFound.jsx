import { Button, Pill } from '../components/ui'

/** Shown for any address that is not a page on the site. */
export default function NotFound() {
  return (
    <section className="page-x py-24">
      <div className="wrap flex flex-col items-start gap-5">
        <Pill>Page not found</Pill>
        <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-1.5px] md:text-[56px]">We could not find that page.</h1>
        <p className="max-w-[560px] text-[18px] text-muted">The link may be old or mistyped. Start from the home page, or request a driver and our team calls you back.</p>
        <div className="flex flex-wrap gap-3"><Button to="/">Back to home</Button><Button to="/contact#message" kind="outline">Request a driver</Button></div>
      </div>
    </section>
  )
}
