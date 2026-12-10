import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './index.css'
import Header from './components/Header'
import { cityFromSlug } from './data/site'
import Footer from './components/Footer'
import Home from './pages/Home'
import Why from './pages/Why'
import Services from './pages/Services'
import How from './pages/How'
import Faqs from './pages/Faqs'
import City from './pages/City'
import Contact from './pages/Contact'
import Partner from './pages/Partner'
import Legal from './pages/Legal'
import NotFound from './pages/NotFound'

const TITLES = {
  '/': 'Vahanza — Drivers for businesses and individuals',
  '/why-vahanza': 'Why Vahanza — One team behind every driver',
  '/services': 'Services — Fleet, personal, truck and bus drivers | Vahanza',
  '/how-it-works': 'How it works — Request a driver | Vahanza',
  '/faqs': 'FAQs | Vahanza',
  '/contact': 'Contact the Vahanza team',
  '/partner': 'Partner with Vahanza',
  '/privacy': 'Privacy Policy | Vahanza',
  '/terms': 'Terms of Use | Vahanza',
  '/refund': 'Refund Policy | Vahanza',
}

/** Page title, and scroll: to the #section if the link has one, else to the top. Runs on every click, even to the same URL. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const city = pathname.startsWith('/cities/') && cityFromSlug(pathname.slice(8))
    document.title = city ? `Drivers in ${city} | Vahanza` : TITLES[pathname] || 'Page not found | Vahanza'
  }, [pathname])
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return }
    const id = decodeURIComponent(hash.slice(1))
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
  }, [pathname, hash, key])
  return null
}

function App() {
  return (
    <>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/why-vahanza" element={<Why />} />
          <Route path="/services" element={<Services />} />
          <Route path="/how-it-works" element={<How />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/cities" element={<Navigate to="/cities/rewa" replace />} />
          <Route path="/cities/:slug" element={<City />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/privacy" element={<Legal page="privacy" key="privacy" />} />
          <Route path="/terms" element={<Legal page="terms" key="terms" />} />
          <Route path="/refund" element={<Legal page="refund" key="refund" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {import.meta.env.VITE_PREVIEW ? <HashRouter><App /></HashRouter> : <BrowserRouter><App /></BrowserRouter>}
  </StrictMode>,
)
