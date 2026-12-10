// All site copy and lists live here, so text changes never touch components.

export const LAUNCH_CITIES = ['Rewa', 'Indore', 'Bhopal', 'Jabalpur', 'Gwalior']
export const PLANNED_CITIES = ['Delhi NCR', 'Mumbai', 'Pune', 'Hyderabad', 'Bengaluru']
/** Where every "Request a driver" button goes until online booking exists. */
export const ASK = '/contact#message'

export const citySlug = (c) => c.toLowerCase().replace(/[^a-z]+/g, '-')

export const NAV = [
  { label: 'Why us', to: '/why-vahanza' },
  { label: 'Services', menu: 'services' },
  { label: 'Cities', menu: 'cities' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'FAQs', to: '/faqs' },
]

export const SERVICES_MENU = [
  {
    id: 'business', title: 'For businesses', mode: 'Fixed plans',
    items: [
      { label: 'Fleet Drivers', line: 'Monthly contract', to: '/services#fleet' },
      { label: 'Truck & Trailer Drivers', line: 'Monthly or yearly', to: '/services#truck' },
      { label: 'Bus & Van Drivers', line: 'Route contract', to: '/services#bus' },
    ],
  },
  {
    id: 'individual', title: 'For individuals', mode: 'On demand',
    items: [
      { label: 'Personal Drivers', line: 'By the hour or day', to: '/services#personal' },
      { label: 'Bus & Van Drivers', line: 'Family & tour trips', to: '/services#bus' },
      { label: 'Truck & Trailer Drivers', line: 'Single trip or haul', to: '/services#truck' },
    ],
  },
]

export const isPlanned = (c) => PLANNED_CITIES.includes(c)
export const ALL_CITIES = [...LAUNCH_CITIES, ...PLANNED_CITIES]
export const cityFromSlug = (s) => ALL_CITIES.find((c) => citySlug(c) === String(s).toLowerCase())

export const FOOTER_COLS = [
  { title: 'Services', links: [
    ['Fleet Drivers', '/services#fleet'], ['Personal Drivers', '/services#personal'],
    ['Truck & Trailer Drivers', '/services#truck'], ['Bus & Van Drivers', '/services#bus']] },
  { title: 'Cities', links: LAUNCH_CITIES.map((c) => [c, `/cities/${citySlug(c)}`]) },
  { title: 'Company', links: [['Why us', '/why-vahanza'], ['How it works', '/how-it-works'], ['FAQs', '/faqs'], ['Contact', '/contact']] },
  { title: 'Legal', links: [['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Refund Policy', '/refund']] },
]
