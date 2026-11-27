import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { SearchArt } from '../assets/illustrations'
import { MechanicCard } from '../components/cards'
import { MechanicContact, usePaged, usePlaceName } from '../components/home'
import { Icon3D } from '../components/icon3d'
import { SearchFilterBar } from '../components/search'
import { AppShell, CardGrid } from '../components/shell'
import { CardMenu } from '../components/trust'
import { Button, ButtonLink, Card, CardSkeletons, EmptyState, ErrorState } from '../components/ui'
import { listMechanics, recordMechanicView, type MechanicListItem } from '../lib/api'
import { useAuth } from '../lib/auth'
import { districtName, placeName } from '../lib/catalog'
import { useIsDesktop } from '../lib/layout'
import { cleared, EMPTY_MECHANICS, isFiltered, useListQuery } from '../lib/search'
import { track, trackScreen } from '../lib/track'

/** "पास के मिस्त्री": owners and drivers find a nearby mechanic and call / WhatsApp them. */
export default function Mechanics() {
  const { profile } = useAuth()
  if (profile?.role === 'mechanic') return <Navigate to="/home" replace />
  return <MechanicList />
}

function MechanicList() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const desktop = useIsDesktop()
  const city = usePlaceName()
  const [query, setQuery] = useListQuery('mechanics', EMPTY_MECHANICS)
  useEffect(() => { trackScreen('mechanics_list') }, [])
  const list = usePaged<MechanicListItem>((offset) => listMechanics(query, { offset }), [JSON.stringify(query)])
  const filtered = isFiltered(query)
  const near = list.place ? districtName(list.place, lang) : ''
  const title = near ? t('mech.list.titleCity', { city: near }) : t('mech.list.title')
  const count = list.items ? t(filtered ? 'mech.list.found' : 'mech.list.count', { n: list.total ?? list.items.length }) : null

  return (
    <AppShell title={title} sub={city || undefined} width="wide">
      {count && <p className="mb-2 text-right text-sm text-text-2" aria-live="polite">{count}</p>}
      <SearchFilterBar kind="mechanics" value={query} onChange={setQuery} count={(q) => listMechanics(q, { limit: 1 }).then((r) => r.total ?? r.items.length)} />
      <div className="mt-4">
        {list.error && <ErrorState onRetry={list.retry} />}
        {list.items?.length === 0 && (filtered
          ? <EmptyState art={<SearchArt />} title={t('mech.list.emptyFilter')}
              action={<Button variant="outline" onClick={() => setQuery(cleared('mechanics', query))}>{t('home.clearFilter')}</Button>} />
          : <EmptyState art={<Icon3D name="wrench" size="lg" />} title={t('mech.list.emptyTitle')} body={t('mech.list.emptyBody')} />)}
        <CardGrid>
          {list.items === null && !list.error && <CardSkeletons count={desktop ? 4 : 2} />}
          {list.items?.map((m) => (
            <MechanicCard key={m.id}
              onOpen={() => { track('mechanic_details', { verified: m.verified }); void recordMechanicView(m.id).catch(() => {}) }}
              data={{ id: m.id, name: m.name || '', business_name: m.business_name, photo_url: m.photo_url, verified: m.verified, open: true,
                rating_avg: m.rating_avg, rating_count: m.rating_count, distance_km: m.distance_km, landmark: m.landmark,
                place: m.district && m.state ? placeName(`${m.district}, ${m.state}`, lang) : '', m }}
              menu={<CardMenu target={{ type: 'profile', id: m.id }} personId={m.id} name={m.business_name || m.name || ''}
                onBlocked={() => list.setItems((cur) => cur?.filter((x) => x.id !== m.id) || null)} />}
              actions={<MechanicContact mechanicId={m.id} name={(m.name || '').split(' ')[0]} />} />
          ))}
        </CardGrid>
        {list.more && <Button variant="outline" block className="mt-4" loading={list.loadingMore} onClick={() => void list.loadMore()}>{t('mech.list.more')}</Button>}
      </div>
      <Card className="mt-6 flex items-center gap-3">
        <Icon3D name="gear" size="sm" />
        <p className="min-w-0 flex-1 text-sm text-text-2">{t('mech.list.moreSoon')}</p>
        <ButtonLink to="/soon" variant="outline" size="sm" className="shrink-0">{t('mech.list.moreSoonBtn')}</ButtonLink>
      </Card>
    </AppShell>
  )
}
