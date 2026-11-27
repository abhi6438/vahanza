import * as A from '../assets/illustrations'
import { MechanicCard } from '../components/cards'
import { VehicleArt } from '../components/form'
import { Icon3D, type Icon3DName } from '../components/icon3d'
import { Badge, Button, Card, CardSkeletons, Chip, EmptyState, ErrorState, Icon, Note } from '../components/ui'

const ICONS_3D: Icon3DName[] = ['truck', 'trailer', 'bus', 'car', 'tractor', 'pickup', 'auto', 'driver', 'phone', 'pin', 'bell', 'idcard', 'doc', 'check', 'wrench', 'package', 'gear', 'chart', 'handshake', 'star', 'gift', 'megaphone', 'lock']

const SAMPLE_MECH = {
  id: 'sample', name: 'Raju Kumar', business_name: 'Raju Motor Garage', photo_url: null, place: 'Rewa', landmark: 'Bypass, near petrol pump',
  verified: true, rating_avg: 4.5, rating_count: 6, distance_km: 3, open: true,
  m: { vehicles: ['truck', 'bus', 'pickup'], work_types: ['engine', 'tyre', 'electrical', 'welding'], on_road: true, timing: 'late', landmark: null },
} as const satisfies Parameters<typeof MechanicCard>[0]['data']

/** Dev only (/dev/gallery): every illustration, vehicle and primitive, for visual checks in both themes. */
export default function DevGallery() {
  const arts = Object.entries(A)
  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="font-display text-3xl font-semibold">Gallery</h1>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        {arts.map(([k, C]) => <Card key={k}><C /><p className="text-xs text-text-2">{k}</p></Card>)}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {['truck', 'bus', 'car', 'jcb', 'tractor', 'auto', 'trailer', 'pickup'].map((v) => <Card key={v} className="w-32 text-center"><VehicleArt kind={v} className="mx-auto h-12 w-20" /><p className="text-xs">{v}</p></Card>)}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button variant="action" icon={Icon.plus}>Action</Button><Button icon={Icon.phone}>Primary</Button><Button variant="success" icon={Icon.phone}>Call</Button>
        <Button variant="outline" icon={Icon.whatsapp}>Outline</Button><Button variant="ghost">Ghost</Button>
        <Chip selected onClick={() => {}} icon={<VehicleArt kind="truck" className="h-4 w-7" />}>Truck</Chip><Chip selected={false} onClick={() => {}}>Bus</Chip>
        <Badge tone="success" icon={Icon.verified}>Verified</Badge><Badge tone="warning">Pending</Badge><Badge>Neutral</Badge>
        <span className="live-dot" />
      </div>
      <h2 className="mt-8 font-display text-xl font-bold">3D icons (Icon3D)</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        {ICONS_3D.map((n) => <Card key={n} className="w-24 text-center"><Icon3D name={n} size="lg" className="mx-auto" /><p className="mt-1 text-xs text-text-2">{n}</p></Card>)}
      </div>
      <div className="mt-3 flex items-end gap-4">{(['xs', 'sm', 'md', 'lg'] as const).map((s) => <span key={s} className="text-center text-xs text-text-2"><Icon3D name="truck" size={s} /><br />{s}</span>)}</div>
      <h2 className="mt-8 font-display text-xl font-bold">MechanicCard</h2>
      <div className="mt-3 grid max-w-4xl gap-3 md:grid-cols-2">
        <MechanicCard data={SAMPLE_MECH} actions={<Button variant="success" block icon={Icon.phone} className="mt-3">Call</Button>} />
        <MechanicCard self data={{ ...SAMPLE_MECH, verified: false, rating_count: 0 }} />
      </div>
      <h2 className="mt-8 font-display text-xl font-bold">Surfaces</h2>
      <div className="surface-hero mt-3 rounded-lg p-6"><p className="font-display text-2xl font-bold">surface-hero</p><p className="opacity-90">solid header colour, white text</p></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Card><p className="font-semibold">Card</p><p className="text-sm text-text-2">border + hairline shadow</p></Card>
        <Card interactive><p className="font-semibold">Card interactive</p><p className="text-sm text-text-2">border darkens on hover</p></Card>
        <div className="rounded-lg bg-surface-2 p-card"><p className="font-semibold">surface-2</p><p className="text-sm text-text-2">sunken area</p></div>
      </div>
      <h2 className="mt-8 font-display text-xl font-bold">States</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <EmptyState art={<A.SearchArt />} title="Empty" body="Nothing here yet" action={<Button variant="outline">Action</Button>} />
        <ErrorState onRetry={() => {}} />
        <div className="grid gap-2"><Note tone="success" icon={Icon.check}>Success note</Note><Note tone="error" icon={Icon.alert}>Error note</Note><Note tone="info" icon={Icon.info}>Info note</Note></div>
        <CardSkeletons count={1} height="h-32" />
      </div>
    </div>
  )
}
