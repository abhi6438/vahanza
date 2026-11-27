import { brand } from './brand'
import { supabase } from './supabase'
import { toParams, type DriverQuery, type JobQuery, type MechanicQuery } from './search'
import type { Timing, VehicleKey, WorkType } from './catalog'
import type { ThemeConfig } from './brand-theme'

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api/v1'

export class ApiError extends Error {
  status: number
  /** Machine-readable reason from the API, e.g. "name_has_number" or "incomplete". */
  code?: string
  detail?: unknown
  constructor(status: number, message: string, detail?: unknown) {
    super(message)
    this.status = status
    this.detail = detail
    if (detail && typeof detail === 'object' && 'code' in detail) this.code = String((detail as { code: unknown }).code)
  }
}

/** Calls our FastAPI with the current login token and brand header. */
export async function api<T>(path: string, init: RequestInit & { json?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('X-Brand', brand.id)
  headers.set('X-App-Version', __APP_VERSION__)
  if (init.json !== undefined) headers.set('Content-Type', 'application/json')
  if (init.auth !== false) {
    const { data } = await supabase.auth.getSession()
    if (data.session) headers.set('Authorization', `Bearer ${data.session.access_token}`)
  }
  const res = await fetch(BASE + path, {
    ...init,
    headers,
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  })
  if (!res.ok) {
    let msg = res.statusText
    let detail: unknown
    try {
      const body = await res.json()
      detail = body.detail
      msg = typeof body.detail === 'string' ? body.detail : body.error?.message || (detail as { code?: string })?.code || msg
    } catch {
      /* not json */
    }
    throw new ApiError(res.status, msg, detail)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

/** Same as api() but returns the raw file (e.g. an Excel template). */
export async function apiBlob(path: string): Promise<Blob> {
  const headers = new Headers({ 'X-Brand': brand.id, 'X-App-Version': __APP_VERSION__ })
  const { data } = await supabase.auth.getSession()
  if (data.session) headers.set('Authorization', `Bearer ${data.session.access_token}`)
  const res = await fetch(BASE + path, { headers })
  if (!res.ok) throw new ApiError(res.status, res.statusText)
  return res.blob()
}

export interface Profile {
  id: string
  tenant_id: string
  role: 'driver' | 'owner' | 'mechanic' | 'admin' | 'super_admin' | null
  name: string | null
  business_name: string | null
  phone: string | null
  photo_url: string | null
  lang: 'hi' | 'en'
  city: string | null
  district: string | null
  state: string | null
  pincode: string | null
  verified: boolean
  setup_done: boolean
  /** Number is in the test list: hidden from real users, left out of analytics. */
  is_test?: boolean
  /** Rewards: trust tick, points balance, Premium end */
  tick?: Tick | null
  points?: number
  premium_until?: string | null
}

export interface DriverDetails {
  vehicles: string[]
  max_wheels: number | null
  licence_type: 'LMV' | 'HMV' | 'Transport' | null
  licence_last4?: string | null
  experience_years: number | null
  savings_wanted: number | null
  savings_negotiable: boolean
  pay_prefs: string[]
  work_type: 'full' | 'day' | 'trip' | null
  area: 'local' | 'dist' | 'state' | 'india' | null
  languages: string[]
  available_from: 'now' | 'w1' | 'd15' | 'm1' | null
  is_available?: boolean
  /** YYYY-MM-DD, for the renewal reminder */
  licence_expiry?: string | null
}

export interface FleetGroup {
  id?: string
  vehicle_type: string
  wheels: number | null
  vehicle_count: number
  base_cities: string[]
}

export interface PlaceIn { district: string; state: string; pincode?: string | null; lat?: number | null; lng?: number | null }
/** Mechanic shop details (shop name = profile.business_name, place = profile district/state). */
export interface MechanicDetails { vehicles: VehicleKey[]; work_types: WorkType[]; on_road: boolean; timing: Timing | null; landmark: string | null; is_open?: boolean }
export interface Me { exists: boolean; profile: Profile | null; driver?: DriverDetails | null; fleet?: FleetGroup[] | null; mechanic?: MechanicDetails | null; suggested_role?: 'driver' | 'owner' | null }
/** The first link this phone opened (job share, referral, QR poster, import invite). */
export interface Source { via: 'direct' | 'share' | 'ref' | 'poster' | 'invite'; code?: string | null }
export interface ProfileBody {
  name: string
  business_name?: string | null
  place: PlaceIn
  driver?: DriverDetails & { licence_number?: string | null }
  fleet?: FleetGroup[]
  mechanic?: MechanicDetails
  finish?: boolean
}
export interface PlaceHit { value: string; en: string; hi: string | null; state: string; state_hi?: string | null; pincode?: string; lat?: number | null; lng?: number | null }

/** Resolves a photo URL from the API: dev uploads come back as a path on our API. */
export const photoSrc = (url: string | null | undefined) =>
  !url ? null : url.startsWith('/') ? (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + url : url

export const getMe = () => api<Me>('/me')
export const startMe = (role: 'driver' | 'owner' | 'mechanic', lang: 'hi' | 'en', source?: Source | null) => api<Me>('/me', { method: 'POST', json: { role, lang, source: source || null } })
export const saveProfile = (body: ProfileBody) => api<Me>('/me/profile', { method: 'PUT', json: body })
export const uploadPhoto = (jpeg: Blob) =>
  api<{ photo_url: string }>('/me/photo', { method: 'POST', body: jpeg, headers: { 'Content-Type': jpeg.type || 'image/jpeg' } })
export const removePhoto = () => api<void>('/me/photo', { method: 'DELETE' })
export const heartbeat = () => api<void>('/me/seen', { method: 'POST' })

export const geo = {
  pincode: (pin: string) => api<PlaceHit>(`/geo/pincode/${pin}`, { auth: false }),
  reverse: (lat: number, lng: number) => api<PlaceHit>(`/geo/reverse?lat=${lat}&lng=${lng}`, { auth: false }),
  places: (q: string) => api<PlaceHit[]>(`/geo/places?q=${encodeURIComponent(q)}`, { auth: false }),
}

export interface DriverListItem extends DriverDetails {
  id: string
  name: string | null
  photo_url: string | null
  district: string | null
  state: string | null
  verified: boolean
  tick?: Tick | null
  premium?: boolean
  distance_km: number | null
  last_seen_at: string | null
  rating_avg: number | null
  rating_count: number
  /** brought friends: shown first for a few days */
  top?: boolean
  /** confirmed jobs through the app */
  jobs_done?: number
  history_count?: number
  history_confirmed?: number
  history_rehire?: number
}
/** A list page with search + filters: `total` = all matches, `place` = the city the list is centred on. */
export interface ListPage<T> { items: T[]; has_more: boolean; total?: number; place?: string | null }
type Paging = { offset?: number; limit?: number }
export const listDrivers = (q: DriverQuery, page: Paging = {}) => api<ListPage<DriverListItem>>(`/drivers?${toParams(q, page)}`)
export const contactDriver = (id: string, via: 'call' | 'whatsapp') =>
  api<{ phone: string }>(`/drivers/${id}/contact`, { method: 'POST', json: { via } })
export const setAvailability = (is_available: boolean) =>
  api<{ is_available: boolean }>('/me/availability', { method: 'PATCH', json: { is_available } })

// ---- mechanics (मिस्त्री) ----
export interface MechanicListItem extends MechanicDetails {
  id: string; name: string | null; business_name: string | null; photo_url: string | null
  district: string | null; state: string | null; verified: boolean
  rating_avg: number | null; rating_count: number; distance_km: number | null; last_seen_at: string | null
}
/** A listed mechanic before login: first name + initial and shop name, no photo / number / id. */
export interface PublicMechanic extends MechanicDetails {
  name: string | null; business_name: string | null; district: string | null; state: string | null
  verified: boolean; rating_avg: number | null; rating_count: number
}
export interface MyShop { is_open: boolean; views_week: number; calls_week: number; listed: boolean }
export const listMechanics = (q: MechanicQuery, page: Paging = {}) => api<ListPage<MechanicListItem>>(`/mechanics?${toParams(q, page)}`)
export const contactMechanic = (id: string, via: 'call' | 'whatsapp') =>
  api<{ phone: string }>(`/mechanics/${id}/contact`, { method: 'POST', json: { via } })
export const recordMechanicView = (id: string) => api<void>(`/mechanics/${id}/view`, { method: 'POST' })
export const setShopOpen = (is_open: boolean) => api<{ is_open: boolean }>('/me/open', { method: 'PATCH', json: { is_open } })
export const myShop = () => api<MyShop>('/me/shop')

// ---- posts / jobs ----
export interface PostGroup { fleet_group_id: string; vehicle_type: string; wheels: number | null; drivers_needed: number }
export interface Post {
  id: string
  status: 'live' | 'under_check' | 'paused' | 'filled' | 'closed'
  savings_monthly: number
  savings_negotiable: boolean
  pay_mix: Record<string, number>
  base_cities: string[]
  coverage: 'local' | 'state' | 'near' | 'india' | null
  often_cities: string[]
  licence_type: 'LMV' | 'HMV' | 'Transport' | null
  min_experience: number | null
  work_type: 'full' | 'day' | 'trip' | null
  facilities: string[]
  check_flags: string[]
  created_at: string
  expires_at: string
  groups: PostGroup[]
  /** short code for the public / WhatsApp link (/j/<code>) */
  share_code?: string
}
export interface MyPost extends Post { interested: number; new_interested: number; views?: number; hired?: number }
export interface Job extends Post {
  owner_id?: string
  owner_name: string | null
  business_name: string | null
  owner_photo?: string | null
  owner_district: string | null
  owner_state: string | null
  owner_verified: boolean
  owner_tick?: Tick | null
  owner_premium?: boolean
  owner_rating_avg?: number | null
  owner_rating_count?: number
  owner_jobs_done?: number
  owner_fast_reply?: boolean
  distance_km: number | null
  interested: boolean
  interest_status?: 'sent' | 'seen' | 'not_suitable'
}
export interface PostIn {
  groups: { fleet_group_id: string; drivers_needed: number }[]
  work_type: 'full' | 'day' | 'trip'
  savings_monthly: number
  savings_negotiable: boolean
  pay_mix: Record<string, number>
  base_cities: string[]
  coverage: Post['coverage']
  often_cities: string[]
  licence_type: Post['licence_type']
  min_experience: number
  facilities: string[]
}
export interface InterestedDriver extends DriverListItem { interest_status: string; interested_at: string }

export const createPost = (body: PostIn) => api<{ id: string; status: Post['status']; check_flags: string[] }>('/posts', { method: 'POST', json: body })
export const myPosts = () => api<{ items: MyPost[] }>('/posts/mine')
export const setPostStatus = (id: string, status: 'live' | 'paused' | 'filled' | 'closed') => api<{ status: string }>(`/posts/${id}`, { method: 'PATCH', json: { status } })
export const postInterests = (id: string) => api<{ items: InterestedDriver[] }>(`/posts/${id}/interests`)
export const listJobs = (q: JobQuery, page: Paging = {}) => api<ListPage<Job>>(`/jobs?${toParams(q, page)}`)
export const showInterest = (id: string) => api<{ interested: boolean }>(`/jobs/${id}/interest`, { method: 'POST' })
export const removeInterest = (id: string) => api<void>(`/jobs/${id}/interest`, { method: 'DELETE' })
export const contactOwner = (id: string, via: 'call' | 'whatsapp') => api<{ phone: string }>(`/jobs/${id}/contact`, { method: 'POST', json: { via } })
export const myInterests = () => api<{ items: Job[] }>('/me/interests')

// ---- Sprint 8: no-login pages, sharing, referral ----
export interface PublicJob extends Omit<Post, 'check_flags'> {
  owner_district: string | null
  owner_state: string | null
  owner_verified: boolean
  owner_tick?: Tick | null
  owner_premium?: boolean
  owner_rating_avg: number | null
  owner_rating_count: number
  owner_jobs_done?: number
  owner_fast_reply?: boolean
  /** only on the single-job answer: still taking drivers */
  open?: boolean
}
/** A listed driver as an owner sees them before login: first name + initial, no photo / number / id. */
export interface PublicDriver extends DriverDetails {
  name: string | null; district: string | null; state: string | null; verified: boolean
  tick?: Tick | null; premium?: boolean
  rating_avg: number | null; rating_count: number; jobs_done: number; top: boolean
  history_count?: number; history_confirmed?: number; history_rehire?: number
  last_work?: { firm: string | null; district: string | null; vehicle: string; confirmed: boolean } | null
}
export interface PublicStats { posts: number; drivers: number; posts_here: number; drivers_here: number; hired?: number; hired_here?: number; district: string | null }
export const pub = {
  jobs: (q: JobQuery, page: Paging = {}) => api<ListPage<PublicJob>>(`/public/jobs?${toParams(q, page)}`, { auth: false }),
  stats: (district?: string | null) => api<PublicStats>(`/public/stats${district ? `?district=${encodeURIComponent(district)}` : ''}`, { auth: false }),
  job: (code: string) => api<PublicJob>(`/public/jobs/${encodeURIComponent(code)}`, { auth: false }),
  invite: (code: string) => api<{ role: 'driver' | 'owner'; name: string | null; phone: string }>(`/public/invite/${encodeURIComponent(code)}`, { auth: false }),
  drivers: (q: DriverQuery, page: Paging = {}) => api<ListPage<PublicDriver>>(`/public/drivers?${toParams(q, page)}`, { auth: false }),
  driverStats: (district?: string | null) => api<{ drivers: number; drivers_here: number; ready_now: number; district: string | null }>(`/public/driver-stats${district ? `?district=${encodeURIComponent(district)}` : ''}`, { auth: false }),
  ref: (code: string) => api<{ name: string | null; photo_url: string | null; role: string | null }>(`/public/ref/${encodeURIComponent(code)}`, { auth: false }),
  mechanics: (q: MechanicQuery, page: Paging = {}) => api<ListPage<PublicMechanic>>(`/public/mechanics?${toParams(q, page)}`, { auth: false }),
  mechanicStats: (district?: string | null) => api<{ mechanics: number; mechanics_here: number; on_road: number; district: string | null }>(`/public/mechanic-stats${district ? `?district=${encodeURIComponent(district)}` : ''}`, { auth: false }),
}
export interface Growth { ref_code: string; joined: number; completed: number; boost_until: string | null; boost_days: number; views_week: number; views_total: number; looking_due?: boolean }
export const myGrowth = () => api<Growth>('/me/growth')
export const recordView = (driverId: string) => api<void>(`/drivers/${driverId}/view`, { method: 'POST' })

// ---- Sprint 10: "got the job", job views, still looking, verification ----
export interface HireCandidate { id: string; name: string | null; photo_url: string | null; district: string | null; state: string | null; interested: boolean; hire_status: 'pending' | 'confirmed' | 'declined' | null }
export interface Hire { id: number; status: 'pending' | 'confirmed' | 'declined'; created_at: string; post_id: string | null; other_id: string; other_name: string | null; other_business: string | null; other_photo: string | null }
export const work = {
  candidates: (postId: string) => api<{ items: HireCandidate[] }>(`/posts/${postId}/hire-candidates`),
  markHired: (postId: string, driver_ids: string[]) => api<{ asked: number }>(`/posts/${postId}/hires`, { method: 'POST', json: { driver_ids } }),
  mine: () => api<{ items: Hire[] }>('/me/hires'),
  answer: (id: number, confirm: boolean) => api<{ status: string; available: boolean }>(`/hires/${id}/answer`, { method: 'POST', json: { confirm } }),
  viewJob: (postId: string) => api<void>(`/jobs/${postId}/view`, { method: 'POST' }),
  looking: (still: boolean) => api<{ is_available: boolean }>('/me/looking', { method: 'POST', json: { still } }),
}
export type VerifyReason = 'blurry' | 'mismatch' | 'wrong_doc' | 'expired' | 'other'
export interface Verification {
  verified: boolean
  status: 'none' | 'draft' | 'pending' | 'approved' | 'rejected'
  id?: number; kind?: 'driver_licence' | 'owner_business' | 'mechanic_shop'; reason?: VerifyReason | null
  doc_url?: string | null; selfie_url?: string | null; submitted_at?: string | null; reviewed_at?: string | null
}
export interface VerifyItem { id: number; kind: 'driver_licence' | 'owner_business' | 'mechanic_shop'; status: string; reason: VerifyReason | null; doc_url: string | null; selfie_url: string | null; submitted_at: string | null; profile_id: string; name: string | null; business_name: string | null; role: 'driver' | 'owner' | 'mechanic'; phone: string | null; photo_url: string | null; district: string | null; state: string | null }
export const verification = {
  mine: () => api<Verification>('/me/verification'),
  put: (part: 'doc' | 'selfie', jpeg: Blob) => api<Verification>(`/me/verification/${part}`, { method: 'PUT', body: jpeg, headers: { 'Content-Type': jpeg.type || 'image/jpeg' } }),
  submit: () => api<Verification>('/me/verification/submit', { method: 'POST' }),
}

// ---- admin ----
export interface AdminStats {
  days: number
  users: Record<'drivers' | 'owners' | 'new_today' | 'new_period' | 'active_today' | 'active_week' | 'online_now' | 'verified' | 'blocked' | 'drivers_listed' | 'mechanics' | 'mechanics_open', number>
  posts: Record<'live' | 'under_check' | 'filled' | 'drivers_wanted', number>
  interests: number
  contacts: { calls: number; whatsapp: number }
  signups: { day: string; drivers: number; owners: number }[]
  platforms: { platform: string; devices: number }[]
  installs: { pwa: number; apk: number; devices: number }
  funnel: Record<'opened' | 'otp_requested' | 'logged_in' | 'profile_basic' | 'took_action', number>
  time: { avg_minutes: number; sessions: number }
  cities: { district: string; state: string; drivers: number; owners: number }[]
  queue: number
  trust?: {
    hires: number; hires_waiting: number; hires_declined: number; rating_avg: number; ratings: number; ratings_worked: number
    verify_waiting: number; verify_hours: number; verified: number; d7: number; d30: number
  }
  growth?: {
    sources: { via: string; drivers: number; owners: number }[]
    shares: { jobs: number; cards: number; invites: number }
    public: { visitors: number; tapped: number; otp: number; joined: number }
  }
}
export interface Poster { id: number; code: string; place: string; district: string | null; state: string | null; created_at: string; opened: number; joined: number }
export interface QueuePost { id: string; check_flags: string[]; savings_monthly: number; base_cities: string[]; created_at: string; owner_id: string; owner_name: string | null; business_name: string | null; owner_phone: string | null; district: string | null; state: string | null; drivers_needed: number }
export interface QueueProfile { id: string; name: string | null; business_name: string | null; phone: string | null; role: string; district: string | null; state: string | null; check_flags: string[]; created_at: string }
export interface QueueReport { id: string; target_type: 'profile' | 'post'; target_id: string; reason: string; note: string | null; created_at: string; reporter_name: string | null; target_name: string | null; target_business: string | null; target_phone: string | null; target_profile_id: string | null; open_reports: number }
export interface AdminUser { id: string; name: string | null; business_name: string | null; phone: string | null; role: 'driver' | 'owner' | 'mechanic'; district: string | null; state: string | null; verified: boolean; blocked: boolean; is_test: boolean; setup_done: boolean; created_at: string; last_seen_at: string | null; posts: number; interests: number; tick?: Tick | null; tick_black?: boolean; points?: number; premium_until?: string | null }

export const admin = {
  stats: (days: number) => api<AdminStats>(`/admin/stats?days=${days}`),
  queue: () => api<{ posts: QueuePost[]; profiles: QueueProfile[]; reports: QueueReport[] }>('/admin/queue'),
  reviewPost: (id: string, action: 'approve' | 'reject') => api(`/admin/posts/${id}/review`, { method: 'POST', json: { action } }),
  reviewReport: (id: string, action: 'dismiss' | 'block_target' | 'close_post') => api(`/admin/reports/${id}/review`, { method: 'POST', json: { action } }),
  reviewProfile: (id: string, action: 'clear' | 'block') => api(`/admin/profiles/${id}/review`, { method: 'POST', json: { action } }),
  users: (q: { q?: string; role?: string | null; flag?: string | null; offset?: number }) => {
    const p = new URLSearchParams()
    if (q.q) p.set('q', q.q)
    if (q.role) p.set('role', q.role)
    if (q.flag) p.set('flag', q.flag)
    if (q.offset) p.set('offset', String(q.offset))
    return api<{ items: AdminUser[]; has_more: boolean }>(`/admin/users?${p}`)
  },
  patchUser: (id: string, patch: { verified?: boolean; blocked?: boolean }) => api<{ verified: boolean; blocked: boolean }>(`/admin/users/${id}`, { method: 'PATCH', json: patch }),
  // bulk import (Sprint 7)
  upload: (role: 'driver' | 'owner', file: File, dryRun: boolean, source = '') => {
    const p = new URLSearchParams({ role, dry_run: String(dryRun), filename: file.name.slice(0, 120), source: source.slice(0, 120) })
    return api<ImportResult>(`/admin/imports?${p}`, { method: 'POST', body: file, headers: { 'Content-Type': 'application/octet-stream' } })
  },
  imports: () => api<{ items: ImportRow[] }>('/admin/imports'),
  template: (role: 'driver' | 'owner') => apiBlob(`/admin/imports/template?role=${role}`),
  prospects: (q: { status?: ProspectStatus; role?: string | null; q?: string; import_id?: number | null; offset?: number }) => {
    const p = new URLSearchParams()
    if (q.status) p.set('status', q.status)
    if (q.role) p.set('role', q.role)
    if (q.q) p.set('q', q.q)
    if (q.import_id) p.set('import_id', String(q.import_id))
    if (q.offset) p.set('offset', String(q.offset))
    return api<{ items: Prospect[]; counts: Record<ProspectStatus, number>; has_more: boolean }>(`/admin/prospects?${p}`)
  },
  inviteConfig: () => api<{ sms: boolean; sms_dry_run: boolean; app_url: string | null; max_invites: number; gap_days: number }>('/admin/invite-config'),
  inviteSms: (body: { ids?: number[]; role?: string | null; import_id?: number | null }) => api<{ sent: number }>('/admin/prospects/invite-sms', { method: 'POST', json: body }),
  inviteWhatsapp: (id: number) => api<{ url: string; text: string }>(`/admin/prospects/${id}/whatsapp`, { method: 'POST', json: { app_url: window.location.origin } }),
  posters: () => api<{ items: Poster[] }>('/admin/posters'),
  verifications: () => api<{ items: VerifyItem[] }>('/admin/verifications'),
  reviewVerification: (id: number, action: 'approve' | 'reject', reason?: VerifyReason) =>
    api<{ status: string }>(`/admin/verifications/${id}/review`, { method: 'POST', json: { action, reason: reason || null } }),
  newPoster: (body: { place: string; district?: string | null; state?: string | null }) => api<Poster>('/admin/posters', { method: 'POST', json: body }),
  optOut: (id: number, opted_out: boolean) => api<{ opted_out: boolean }>(`/admin/prospects/${id}`, { method: 'PATCH', json: { opted_out } }),
}

export type ProspectStatus = 'all' | 'ready' | 'invited' | 'joined' | 'opted_out'
export interface ImportPreviewRow {
  row: number; status: 'new' | 'update' | 'on_app' | 'bad'; reason?: 'wrong_number' | 'repeated'
  phone: string | null; raw_phone: string; name: string | null; business_name: string | null
  district: string | null; state: string | null; vehicles: string[]; vehicle_count: number | null; warnings: string[]
}
export interface ImportResult {
  id?: number
  columns?: Record<string, string>
  ignored?: string[]
  counts: { new: number; update: number; on_app: number; bad: number; warnings: number; total: number }
  rows?: ImportPreviewRow[]
}
export interface ImportRow { id: number; role: 'driver' | 'owner'; filename: string | null; source: string | null; total: number; added: number; updated: number; on_app: number; bad: number; created_at: string; admin_name: string | null; people: number; invited: number; joined: number }
export interface Prospect {
  id: number; role: 'driver' | 'owner'; phone: string; name: string | null; business_name: string | null; district: string | null; state: string | null
  vehicles: string[]; vehicle_count: number | null; invites: number; last_invited_at: string | null; last_channel: 'sms' | 'whatsapp' | null
  opted_out: boolean; joined_at: string | null; created_at: string; can_invite: boolean
}

// ---- trust: reports, blocks, ratings ----
export type ReportReason = 'asked_money' | 'wrong_number' | 'fake' | 'behaviour' | 'other'
export const sendReport = (target_type: 'profile' | 'post', target_id: string, reason: ReportReason, note?: string) =>
  api<{ reported: boolean }>('/reports', { method: 'POST', json: { target_type, target_id, reason, note: note || null } })
export const blockPerson = (id: string) => api<{ blocked: boolean }>(`/blocks/${id}`, { method: 'POST' })
export const unblockPerson = (id: string) => api<void>(`/blocks/${id}`, { method: 'DELETE' })
export interface BlockedPerson { id: string; name: string | null; business_name: string | null; role: string; photo_url: string | null; created_at: string }
export const myBlocks = () => api<{ items: BlockedPerson[] }>('/me/blocks')
export interface ToRate { id: string; name: string | null; business_name: string | null; role: 'driver' | 'owner' | 'mechanic'; photo_url: string | null; last_contact: string; worked?: boolean }
export const toRate = () => api<{ items: ToRate[] }>('/me/to-rate')
export const ratePerson = (ratee_id: string, stars: number, tags: string[]) => api<{ rated: boolean }>('/ratings', { method: 'POST', json: { ratee_id, stars, tags } })

// ---------------------------------------------------------------- notifications (Sprint 6)
export type NotifKind = 'new_post' | 'new_interest' | 'interest_seen' | 'post_live' | 'post_rejected' | 'profile_views' | 'licence_expiry' | 'referral_joined'
  | 'hire_confirm' | 'hire_done' | 'verify_result' | 'weekly_jobs' | 'post_views' | 'come_back' | 'still_looking'
  | 'history_request' | 'history_answered' | 'reward'
export interface Notif {
  id: number
  kind: NotifKind
  data: { post_id?: string; owner?: string; driver?: string; driver_id?: string; vehicles_raw?: string[]; n?: number; savings?: string; days?: number; date?: string; name?: string; ok?: boolean; reason?: string; hire_id?: number; answer?: 'yes' | 'no' | 'dates' | 'admin_ok' | 'admin_rejected'; id?: string; what?: 'tick' | 'premium' | 'points'; tick?: Tick; kind?: string; points?: number; source?: string }
  read_at: string | null
  created_at: string
}
export type NotifyPrefs = { new_post: boolean; new_interest: boolean; interest_seen: boolean }
export const notifications = {
  list: (before?: number) => api<{ items: Notif[]; unread: number; has_more: boolean }>(`/notifications${before ? `?before=${before}` : ''}`),
  unread: () => api<{ unread: number }>('/notifications/unread'),
  read: (ids?: number[]) => api<void>('/notifications/read', { method: 'POST', json: { ids } }),
  pushConfig: () => api<{ webpush: boolean; fcm: boolean; vapid_public_key: string | null }>('/push/config', { auth: false }),
  subscribe: (kind: 'webpush' | 'fcm', endpoint: string, keys: Record<string, string> = {}) =>
    api<{ subscribed: boolean }>('/push/subscribe', { method: 'POST', json: { kind, endpoint, keys } }),
  unsubscribe: (endpoint: string) => api<void>('/push/unsubscribe', { method: 'POST', json: { endpoint } }),
  prefs: () => api<NotifyPrefs>('/me/notify-prefs'),
  setPrefs: (p: Partial<NotifyPrefs>) => api<NotifyPrefs>('/me/notify-prefs', { method: 'PATCH', json: p }),
}

// ---- runtime brand theme (Admin → Settings → Appearance) ----
export interface ThemeState { draft: ThemeConfig | null; published: ThemeConfig | null; version: number; published_at: string | null; draft_at: string | null }
export const getPublishedTheme = () => api<{ theme: ThemeConfig | null; version: number }>('/theme', { auth: false })
export const adminTheme = {
  get: () => api<ThemeState>('/admin/theme'),
  saveDraft: (theme: ThemeConfig) => api<ThemeState>('/admin/theme/draft', { method: 'PUT', json: theme }),
  publish: (theme: ThemeConfig) => api<ThemeState>('/admin/theme/publish', { method: 'POST', json: theme }),
  /** back to the brand's own colours (brands/<id>.json) */
  reset: () => api<ThemeState>('/admin/theme/published', { method: 'DELETE' }),
}

// ---- driver work history ("काम का अनुभव") ----
export type HistoryStatus = 'pending' | 'confirmed' | 'needs_fix' | 'owner_fixed' | 'disputed' | 'admin_ok' | 'admin_rejected'
export interface HistoryEntry {
  id: string
  owner_on_app: boolean
  owner_name: string | null
  firm_name: string | null
  district: string | null
  state: string | null
  owner_verified: boolean
  vehicle: string
  wheels: number | null
  start_month: string
  end_month: string | null
  work_type: 'full' | 'day' | 'trip' | null
  area: 'local' | 'dist' | 'state' | 'india' | null
  source: 'driver' | 'hire'
  status: HistoryStatus
  owner_stars: number | null
  owner_tags: string[]
  rehire: boolean | null
  /** owner_fixed: the months the owner says (waiting for Vahanza) */
  owner_start_month?: string | null
  owner_end_month?: string | null
  // the driver's own view
  note?: string | null
  hidden?: boolean
  invite_count?: number
  invited_at?: string | null
  answered_at?: string | null
  owner_answer?: 'yes' | 'no' | 'dates' | null
  owner_id?: string | null
  owner_phone?: string | null
  typed_owner_name?: string | null
  typed_firm_name?: string | null
}
export interface HistorySummary { count: number; confirmed: number; confirmed_years: number; rehire: number }
export interface HistoryIn {
  owner_id?: string | null
  owner_name?: string | null
  firm_name?: string | null
  owner_place?: string | null
  owner_phone?: string | null
  vehicle: string
  wheels?: number | null
  start_month: string
  end_month?: string | null
  work_type?: string | null
  area?: string | null
  note?: string | null
}
export interface HistorySent { id: string; status: HistoryStatus; sent: 'app' | 'link' | 'capped' | 'none'; token?: string; phone?: string }
export interface OwnerHit { id: string; name: string | null; firm_name: string | null; district: string | null; state: string | null; verified: boolean }
export interface HistoryRequest extends HistoryEntry { driver_id: string; driver_name: string | null; driver_photo: string | null; driver_district: string | null }
export interface HistoryAnswer { answer: 'yes' | 'no' | 'dates'; stars?: number | null; tags?: string[]; rehire?: boolean | null; start_month?: string; end_month?: string | null }
export interface PublicHistory { vehicle: string; wheels: number | null; start_month: string; end_month: string | null; work_type: string | null; firm_name: string | null; owner_name: string | null; district: string | null; status: HistoryStatus; driver: string | null; driver_photo: string | null }
export interface AdminHistory extends HistoryEntry { driver_id: string; driver_name: string | null; driver_phone: string | null; owner_phone: string | null }
export const history = {
  mine: () => api<{ items: HistoryEntry[]; summary: HistorySummary; max: number }>('/me/history'),
  add: (b: HistoryIn) => api<HistorySent>('/me/history', { method: 'POST', json: b }),
  edit: (id: string, b: HistoryIn) => api<HistorySent>(`/me/history/${id}`, { method: 'PATCH', json: b }),
  hide: (id: string, hidden: boolean) => api<{ hidden: boolean }>(`/me/history/${id}/hide`, { method: 'POST', json: { hidden } }),
  remove: (id: string) => api<void>(`/me/history/${id}`, { method: 'DELETE' }),
  remind: (id: string) => api<HistorySent>(`/me/history/${id}/remind`, { method: 'POST' }),
  owners: (q: string) => api<{ items: OwnerHit[] }>(`/history/owners?q=${encodeURIComponent(q)}`),
  requests: () => api<{ items: HistoryRequest[] }>('/me/history-requests'),
  answer: (id: string, b: HistoryAnswer) => api<{ status: HistoryStatus }>(`/history/${id}/answer`, { method: 'POST', json: b }),
  ofDriver: (id: string) => api<{ items: HistoryEntry[]; summary: HistorySummary; locked?: boolean; more?: number }>(`/drivers/${id}/history`),
  publicGet: (token: string) => api<PublicHistory>(`/public/history/${encodeURIComponent(token)}`, { auth: false }),
  publicAnswer: (token: string, b: HistoryAnswer) => api<{ status: HistoryStatus }>(`/public/history/${encodeURIComponent(token)}/answer`, { method: 'POST', json: b, auth: false }),
  adminList: (status: 'todo' | 'disputed' | 'all' = 'todo') => api<{ items: AdminHistory[] }>(`/admin/history?status=${status}`),
  adminCheck: (id: string, action: 'ok' | 'keep' | 'reject', note?: string) => api<{ status: HistoryStatus }>(`/admin/history/${id}/check`, { method: 'POST', json: { action, note } }),
}

// ---- rewards: अंक (points), ticks, Premium ----
export type Tick = 'gray' | 'blue' | 'gold' | 'black'
export interface TickStep { key: string; done: boolean; have?: number; need?: number }
export interface Plan { id: 'm1' | 'm3'; days: number; points: number }
export interface InviteStatus { friends: number; per_friend: number; cross_role: number; friend_gets: number; milestones: { at: number; points: number; done: boolean }[]; next: { at: number; points: number } | null }
export interface EarnRule { kind: string; points: number; once: boolean; cap: number | null; done: boolean; month: number }
export interface LedgerRow { kind: string; points: number; note: string | null; at: string }
export interface Rewards {
  role: 'driver' | 'owner'
  points: number
  tick: Tick | null
  premium: boolean
  premium_until: string | null
  gold_free_used: boolean
  ladder: { tick: Tick; steps: TickStep[] }[]
  earn: EarnRule[]
  plans: Plan[]
  invite: InviteStatus
  premium_source: 'points' | 'gold' | 'admin' | 'trial' | 'prize' | null
  gold_days: number
  limits: { history: [number, number]; posts: [number, number] }
  streak: { on: boolean; days: number; every: number; points: number; today: boolean; in_cycle: number }
  challenges: { id: string; title_hi: string; title_en: string | null; kind: string; target: number; points: number; end: string | null; have: number; done: boolean }[]
  leaderboard: { on: boolean; district: string | null; state: string | null; top: number; points: number; premium_days: number
    items: { rank: number; name: string; photo_url: string | null; tick: Tick | null; friends: number; me: boolean }[]
    me: { rank: number | null; friends: number } | null }
  ledger: LedgerRow[]
}
export interface Viewer { id: string; name: string | null; firm?: string | null; district: string | null; state: string | null; photo_url: string | null; tick: Tick | null; day: string; vehicles?: string[]; experience_years?: number | null }
export const rewards = {
  get: () => api<Rewards>('/me/rewards'),
  summary: () => api<RewardsSummary>('/me/rewards/summary'),
  buyWithPoints: (plan: Plan['id']) => api<{ premium: boolean; premium_until: string }>('/me/premium/points', { method: 'POST', json: { plan } }),
  profileViewers: () => api<{ week: number; month: number; premium: boolean; items: Viewer[] }>('/me/profile-viewers'),
  postViewers: (postId: string) => api<{ count: number; premium: boolean; items: Viewer[] }>(`/posts/${postId}/viewers`),
  adminConfig: () => api<{ config: RewardsConfig; defaults: RewardsConfig; kinds: string[]; roles: Record<string, string[]>; challenge_kinds: string[] }>('/admin/rewards/config'),
  saveConfig: (c: RewardsConfig) => api<{ config: RewardsConfig }>('/admin/rewards/config', { method: 'PUT', json: c }),
  stats: () => api<RewardsStats>('/admin/rewards/stats'),
  admin: (id: string, b: { black?: boolean; premium_days?: number; premium_off?: boolean; points?: number; note?: string }) =>
    api<{ tick: Tick | null; tick_black: boolean; points: number; premium: boolean; premium_until: string | null }>(`/admin/users/${id}/rewards`, { method: 'POST', json: b }),
}
export interface EarnCfg { points: number; cap: number | null; on: boolean }
export interface ChallengeCfg { id: string; title_hi: string; title_en?: string | null; kind: string; target: number; points: number; roles: ('driver' | 'owner')[]; start: string; end: string; on: boolean }
export interface RewardsConfig {
  earn: Record<string, EarnCfg>
  friends: { cross_role: number; milestones: [number, number][] }
  plans: Record<'driver' | 'owner', Record<'m1' | 'm3', { days: number; points: number }>>
  free: { trial_days: number; gold_days: number }
  limits: { history: [number, number]; posts: [number, number] }
  streak: { on: boolean; days: number; points: number }
  leaderboard: { on: boolean; top: number; points: number; premium_days: number }
  challenges: ChallengeCfg[]
}
export interface RewardsStats { given_30d: number; spent_30d: number; earners_30d: number; premium: Record<string, number>; top_inviters: { id: string; name: string | null; business_name: string | null; role: string; district: string | null; friends: number }[] }
export interface RewardsSummary { points: number; streak: number; streak_today: boolean; streak_on: boolean; streak_every: number; premium: boolean; premium_until: string | null; plan_points: number; plan_days: number; per_friend: number }
