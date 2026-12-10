import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon3D, type Icon3DName } from '../components/icon3d'
import { AppShell } from '../components/shell'
import { Badge, Button, Icon } from '../components/ui'
import { storage } from '../lib/storage'
import { track, trackScreen } from '../lib/track'

/** Texts: soonItem.<k>.name / soonItem.<k>.desc in hi.json + en.json. First one is shown big. */
/** 3D icon for the items that have one; the rest keep a small Lucide icon. */
const ICON3D: Record<string, Icon3DName> = { mech: 'wrench', parts: 'gear', transport: 'package', load: 'truck', bus: 'bus', sell: 'car' }
const ITEMS = ['parts', 'transport', 'load', 'ret', 'rent', 'bus', 'sell', 'ins', 'lic', 'route', 'tag']

/** Coming-soon features. "Notify me" taps are counted, so the most wanted feature is built first. */
export default function Soon() {
  const { t } = useTranslation()
  const [on, setOn] = useState<string[]>([])
  useEffect(() => {
    trackScreen('soon')
    void storage.getItem('soon-notify').then((v) => v && setOn(JSON.parse(v)))
  }, [])
  function toggle(k: string) {
    const next = on.includes(k) ? on.filter((x) => x !== k) : [...on, k]
    setOn(next)
    void storage.setItem('soon-notify', JSON.stringify(next))
    track(on.includes(k) ? 'soon_notify_off' : 'soon_notify', { feature: k })
  }
  const [first, ...rest] = ITEMS
  const btn = (k: string) => (
    <Button variant={on.includes(k) ? 'primary' : 'outline'} size="sm" block aria-pressed={on.includes(k)} icon={on.includes(k) ? Icon.check : Icon.bell} onClick={() => toggle(k)} className="mt-3">
      {on.includes(k) ? t('soonPage.on') : t('soonPage.notify')}
    </Button>
  )
  return (
    <AppShell title={t('soonPage.title')} sub={t('soonPage.sub')} width="default">
      <p className="mb-4 text-text-2 lg:hidden">{t('soonPage.sub')}</p>
      <section className="anim-rise mb-5 flex flex-col gap-4 overflow-hidden rounded-xl border border-border bg-surface p-5 shadow-sm md:flex-row md:items-center">
        <span className="icon-tile size-20 self-center rounded-xl bg-surface-2"><Icon3D name={ICON3D[first] || 'gear'} size="lg" eager /></span>
        <div className="min-w-0 flex-1">
          <Badge tone="action">{t('soon')}</Badge>
          <p className="mt-2 font-display text-xl font-semibold">{t(`soonItem.${first}.name`)}</p>
          <p className="text-text-2">{t(`soonItem.${first}.desc`)}</p>
        </div>
        <div className="md:w-56">{btn(first)}</div>
      </section>
      <h2 className="mb-3 font-display text-lg font-semibold">{t('soonPage.more')}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {rest.map((k) => (
          <div key={k} className="card-lift flex flex-col rounded-lg border border-border bg-surface p-card shadow-sm">
            <span className="icon-tile size-12 rounded-lg bg-surface-2 text-primary">{ICON3D[k] ? <Icon3D name={ICON3D[k]} size="md" /> : Icon.sparkle}</span>
            <strong className="mt-2 font-semibold leading-snug">{t(`soonItem.${k}.name`)}</strong>
            <p className="mt-1 flex-1 text-sm text-text-2">{t(`soonItem.${k}.desc`)}</p>
            {btn(k)}
          </div>
        ))}
      </div>
    </AppShell>
  )
}
