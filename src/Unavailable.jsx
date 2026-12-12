import { useEffect, useState } from 'react'
import { company } from './data/content'
import logo from './assets/logo.png'

const RETRY_SECONDS = 20

// Shown instead of the store when the products cannot be loaded from the backend (there is no sample data).
// It tries again by itself every few seconds, so the store comes back without the shopper doing anything.
export default function Unavailable() {
  const [left, setLeft] = useState(RETRY_SECONDS)
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0) window.location.reload()
  }, [left])

  return (
    <main className="grid min-h-screen place-items-center bg-white px-4 text-center">
      <div className="max-w-md">
        <img src={logo} alt="Grandeur Bath" className="mx-auto h-16 w-16 object-contain" />
        <h1 className="mt-5 text-2xl font-bold text-heading">The store is temporarily unavailable</h1>
        <p className="mt-2 text-[15px]">We could not load our products right now. Trying again in {left} seconds.</p>
        <button type="button" onClick={() => window.location.reload()} className="gold-grad mt-6 cursor-pointer rounded-lg px-6 py-3 font-bold text-white">
          Try again now
        </button>
        <p className="mt-6 text-sm">
          Need help now? Call <a href={`tel:${company.phoneRaw}`} className="font-bold text-primary-dark">{company.phone}</a> or{' '}
          <a href={`https://wa.me/${company.whatsapp}`} className="font-bold text-primary-dark">WhatsApp us</a>.
        </p>
      </div>
    </main>
  )
}
