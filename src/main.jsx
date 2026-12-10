import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './index.css'
import Header from './components/Header'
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

/** Scroll to top on page change, or to the #section when the link has one. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return }
    const id = decodeURIComponent(hash.slice(1))
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
  }, [pathname, hash])
  return null
}

function App() {
  return (
    <>
      <ScrollManager />
      <Header />
      <main>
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
