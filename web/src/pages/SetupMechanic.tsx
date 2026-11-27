import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { MechanicCard } from '../components/cards'
import { Chips, Label, OptionList, TextField, VehicleGrid } from '../components/form'
import { Icon3D, type Icon3DName } from '../components/icon3d'
import { PhotoPicker } from '../components/photo'
import { placeText, PlaceField, type PlaceValue } from '../components/places'
import { scrollToTop } from '../components/ui'
import { Wizard } from '../components/Wizard'
import { ApiError, saveProfile, type MechanicDetails } from '../lib/api'
import { useAuth } from '../lib/auth'
import { TIMINGS, VEHICLES, WORK_TYPES, type Opt, type Timing, type VehicleKey, type WorkType } from '../lib/catalog'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { track, trackScreen } from '../lib/track'

interface Form {
  name: string
  business_name: string
  place: PlaceValue | null
  landmark: string
  vehicles: VehicleKey[]
  work_types: WorkType[]
  on_road: boolean | null
  timing: Timing
}

type Step = 'about' | 'place' | 'vehicles' | 'work' | 'road' | 'preview'
/** first: 5 short steps + preview of the card · edit (Profile → बदलें): the 5 steps, prefilled, no preview */
const FLOWS: Record<'first' | 'edit', Step[]> = {
  first: ['about', 'place', 'vehicles', 'work', 'road', 'preview'],
  edit: ['about', 'place', 'vehicles', 'work', 'road'],
}
const ICONS: Record<Exclude<Step, 'about'>, Icon3DName> = { place: 'pin', vehicles: 'truck', work: 'gear', road: 'phone', preview: 'check' }
const DRAFT = 'setup-mechanic'
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

/** A small 3D cue next to a line of text (never on its own). */
const Cue = ({ name, children }: { name: Icon3DName; children: ReactNode }) => (
  <p className="mb-4 flex items-center gap-2.5 text-text-2"><Icon3D name={name} size="sm" eager /><span className="min-w-0">{children}</span></p>
)

export default function SetupMechanic() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const { profile, mechanic, applyMe } = useAuth()
  const [mode] = useState<keyof typeof FLOWS>(() => (!profile?.setup_done ? 'first' : 'edit'))
  const STEPS = FLOWS[mode]
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [f, setF] = useState<Form>(() => ({
    name: profile?.name || '',
    business_name: profile?.business_name || '',
    place: profile?.district && profile.state ? { district: profile.district, state: profile.state, pincode: profile.pincode } : null,
    landmark: mechanic?.landmark || '',
    vehicles: mechanic?.vehicles || [],
    work_types: mechanic?.work_types || [],
    on_road: mode === 'edit' ? (mechanic?.on_road ?? false) : null,
    timing: mechanic?.timing || 'day',
  }))
  const cur = STEPS[step]

  // first setup: answers are kept on the phone too, so closing the app loses nothing
  const draftLoaded = useRef(mode === 'edit')
  useEffect(() => {
    if (mode !== 'first') return
    void loadDraft<{ f: Form; step: number }>(DRAFT).then((d) => {
      if (d?.f) {
        setF((x) => ({ ...x, ...d.f, name: x.name || d.f.name }))
        if (typeof d.step === 'number' && d.step >= 0 && d.step < STEPS.length) setStep(d.step)
      }
      draftLoaded.current = true
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mode === 'first' && draftLoaded.current) saveDraft(DRAFT, { f, step }) }, [f, step, mode])

  useEffect(() => {
    trackScreen(`mechanic_${mode}_${cur}`)
    scrollToTop()
  }, [cur, mode])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }))
  const canBy: Record<Step, boolean> = {
    about: f.name.trim().length > 1,
    place: !!f.place,
    vehicles: f.vehicles.length > 0,
    work: f.work_types.length > 0,
    road: f.on_road !== null && !!f.timing,
    preview: true,
  }

  const details = (): MechanicDetails => ({
    vehicles: f.vehicles, work_types: f.work_types, on_road: !!f.on_road, timing: f.timing, landmark: f.landmark.trim() || null,
  })

  /** Saved on the server after each step once the place is known (the server needs name + place). */
  async function save(finish: boolean): Promise<boolean> {
    if (!f.place) return true             // step 1 (name) before the place: kept on the phone only
    setBusy(true)
    setError('')
    try {
      const me = await saveProfile({ name: f.name, business_name: f.business_name.trim() || null, place: f.place, mechanic: details(), finish })
      applyMe(me)
      return true
    } catch (e) {
      const code = e instanceof ApiError ? e.code : undefined
      const go = (s: Step) => { const i = STEPS.indexOf(s); if (i >= 0) setStep(i) }
      if (code === 'name_has_number' || code === 'name_short' || code === 'name_long') { setError(t(`err.${code}`)); go('about') }
      else if (code === 'landmark_has_number') { setError(t('err.landmark_has_number')); go('place') }
      else if (code === 'need_vehicle') { setError(t('err.need_vehicle')); go('vehicles') }
      else if (code === 'need_work') { setError(t('err.need_work')); go('work') }
      else setError(t('error.generic'))
      return false
    } finally {
      setBusy(false)
    }
  }

  async function next() {
    const last = step === STEPS.length - 1
    if (cur !== 'preview' && !(await save(last))) return
    if (cur === 'preview' && !(await save(true))) return
    if (!last) return setStep(step + 1)
    if (mode === 'first') { clearDraft(DRAFT); track('signup_profile_basic', { role: 'mechanic' }) }
    else track('profile_updated', { role: 'mechanic' })
    nav('/home', { replace: true })
  }
  const toHome = () => nav('/home', { replace: true })
  const back = step > 0 ? () => setStep(step - 1) : mode === 'edit' ? toHome : undefined
  const isLast = step === STEPS.length - 1

  const titles: Record<Step, string> = {
    about: t('mech.setup.aboutTitle'),
    place: t('mech.setup.placeTitle'),
    vehicles: t('mech.setup.vehiclesTitle'),
    work: t('mech.setup.workTitle'),
    road: t('mech.setup.roadTitle'),
    preview: t('mech.setup.previewTitle'),
  }
  const roadOpts: Opt<'yes' | 'no'>[] = [
    { key: 'yes', label: [t('mech.setup.roadYes'), t('mech.setup.roadYes')] },
    { key: 'no', label: [t('mech.setup.roadNo'), t('mech.setup.roadNo')] },
  ]

  return (
    <Wizard step={step} total={STEPS.length} title={titles[cur]} onBack={back} canNext={canBy[cur]} onNext={() => void next()} busy={busy} error={error}
      nextLabel={cur === 'preview' ? t('mech.setup.finish') : isLast ? t('save') : undefined}>
      {cur === 'about' && (
        <>
          <PhotoPicker owner why={t('photo.whyMechanic')} />
          <Label>{t('mech.setup.name')}</Label>
          <TextField big value={f.name} onChange={(v) => set('name', v)} label={t('mech.setup.name')} placeholder={t('setup.d.namePh')} maxLength={60} voice />
          <Label optional>{t('mech.setup.shop')}</Label>
          <TextField value={f.business_name} onChange={(v) => set('business_name', v)} label={t('mech.setup.shop')} placeholder={t('mech.setup.shopPh')} maxLength={80} voice />
        </>
      )}

      {cur === 'place' && (
        <>
          <Cue name={ICONS.place}>{t('mech.setup.placeSub')}</Cue>
          <PlaceField value={f.place} onChange={(p) => set('place', p)} />
          <Label optional>{t('mech.setup.landmark')}</Label>
          <TextField value={f.landmark} onChange={(v) => set('landmark', v.slice(0, 80))} label={t('mech.setup.landmark')} placeholder={t('mech.setup.landmarkPh')} maxLength={80} />
        </>
      )}

      {cur === 'vehicles' && (
        <>
          <Cue name={ICONS.vehicles}>{t('mech.setup.pickMany')}</Cue>
          <VehicleGrid options={VEHICLES} value={f.vehicles} onPick={(k) => set('vehicles', toggle(f.vehicles, k))} />
        </>
      )}

      {cur === 'work' && (
        <>
          <Cue name={ICONS.work}>{t('mech.setup.pickMany')}</Cue>
          <Chips multi options={WORK_TYPES} value={f.work_types} onChange={(k) => set('work_types', toggle(f.work_types, k))} />
        </>
      )}

      {cur === 'road' && (
        <>
          <OptionList options={roadOpts} value={f.on_road === null ? null : f.on_road ? 'yes' : 'no'} onChange={(k) => set('on_road', k === 'yes')} />
          <div className="mt-6"><Cue name={ICONS.road}><strong className="font-semibold text-text">{t('mech.setup.timingTitle')}</strong></Cue></div>
          <OptionList options={TIMINGS} value={f.timing} onChange={(k) => set('timing', k)} />
        </>
      )}

      {cur === 'preview' && (
        <>
          <Cue name={ICONS.preview}>{t('mech.setup.previewSub')}</Cue>
          <MechanicCard self data={{
            name: f.name.trim(), business_name: f.business_name.trim() || null, photo_url: profile?.photo_url, verified: !!profile?.verified, open: true,
            place: f.place ? placeText({ ...f.place, pincode: null }, lang) : '', m: details(),
          }} />
        </>
      )}
    </Wizard>
  )
}
