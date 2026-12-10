import { Button, Pill } from '../components/ui'

/** Placeholder for pages still being built, so links never lead to a blank screen. */
export default function Soon() {
  return (
    <section className="page-x py-24">
      <div className="wrap flex flex-col items-start gap-5">
        <Pill>Coming soon</Pill>
        <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-1.5px] md:text-[56px]">This page is on the way.</h1>
        <p className="max-w-[560px] text-[18px] text-muted">We are building it now. Until then, you can request a driver and our team calls you back.</p>
        <Button to="/">Back to home</Button>
      </div>
    </section>
  )
}
