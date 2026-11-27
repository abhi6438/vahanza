import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { photoSrc, uploadPhoto } from '../lib/api'
import { useAuth } from '../lib/auth'
import { track } from '../lib/track'

const userIcon = (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7" />
  </svg>
)

/** Shrinks a camera photo to max 512 px JPEG (~50–120 KB) so it uploads fast on 2G/3G. */
export async function shrinkImage(file: File, max = 512): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale)
  const h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.82))
}

export function initials(name: string | null | undefined) {
  const w = (name || '').trim().split(/\s+/).filter(Boolean)
  if (!w.length) return '?'
  return /^[A-Za-z]/.test(w[0]) ? w.map((x) => x[0]).join('').slice(0, 2).toUpperCase() : Array.from(w[0])[0]
}

export function Avatar({ url, name, size = 56 }: { url?: string | null; name?: string | null; size?: number }) {
  const src = photoSrc(url)
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-semibold text-primary ring-1 ring-inset ring-primary/15"
      style={{ width: size, height: size, fontSize: size * 0.4, background: 'var(--c-brand-soft)' }}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initials(name)}
    </span>
  )
}

/** Hook used by the setup screen and the home reminder. */
export function usePhotoUpload() {
  const { setPhotoUrl } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function upload(file: File | undefined, from: string) {
    if (!file) return false
    setBusy(true)
    setError('')
    try {
      const { photo_url } = await uploadPhoto(await shrinkImage(file))
      setPhotoUrl(photo_url)
      track('photo_added', { from })
      return true
    } catch {
      setError('photo.fail')
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, upload }
}

/** Round photo button on the first setup step. Optional. */
export function PhotoPicker({ owner, why }: { owner?: boolean; /** helper line under the photo (default: driver / owner text) */ why?: string }) {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const { busy, error, upload } = usePhotoUpload()
  const src = photoSrc(profile?.photo_url)
  return (
    <div className="flex flex-col items-center">
      <label className="relative grid size-28 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-primary bg-primary-soft text-primary focus-within:outline focus-within:outline-3 focus-within:outline-action">
        {src ? (
          <img src={src} alt={t('photo.yours')} className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-0.5 text-sm font-semibold">
            {userIcon}
            {owner ? t('photo.addLogo') : t('photo.add')}
          </span>
        )}
        {busy && <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-semibold text-white">{t('photo.uploading')}</span>}
        <input type="file" accept="image/*" className="sr-only" aria-label={t('photo.add')} onChange={(e) => void upload(e.target.files?.[0], 'setup')} />
      </label>
      <p className="mt-2 max-w-xs text-center text-sm text-text-2">
        {error ? <span className="text-error">{t(error)}</span> : src ? t('photo.tapToChange') : why ?? (owner ? t('photo.whyOwner') : t('photo.whyDriver'))}
      </p>
    </div>
  )
}

/** Reminder card while there is no photo. Hidden for 3 days after "Later". */
export function PhotoNudge({ role, onLater }: { role: 'driver' | 'owner'; onLater: () => void }) {
  const { t } = useTranslation()
  const { busy, error, upload } = usePhotoUpload()
  return (
    <section className="flex items-start gap-3 rounded-lg border border-action/50 bg-warning-soft p-4">
      <span className="grid size-avatar shrink-0 place-items-center rounded-full bg-surface text-warning">{userIcon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('photo.nudgeTitle')}</p>
        <p className="text-sm text-text-2">{error ? t(error) : role === 'driver' ? t('photo.whyDriver') : t('photo.whyOwner')}</p>
        <div className="mt-3 flex items-center gap-2">
          <label className="inline-flex min-h-ctl-sm cursor-pointer items-center rounded-md bg-action px-4 font-semibold text-on-action focus-within:outline focus-within:outline-3 focus-within:outline-primary">
            {busy ? t('photo.uploading') : t('photo.addShort')}
            <input type="file" accept="image/*" className="sr-only" aria-label={t('photo.add')} onChange={(e) => void upload(e.target.files?.[0], 'nudge')} />
          </label>
          <button type="button" onClick={onLater} className="min-h-ctl-sm rounded-md px-3 text-sm font-semibold text-text-2 hover:bg-surface">{t('later')}</button>
        </div>
      </div>
    </section>
  )
}
