import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'
import 'swiper/css/effect-coverflow'
import './index.css'
import { setCatalog, setStoreContent } from './data/shop'
import { setSiteContent } from './data/content'
import { getProducts, getStorefront } from './api'

// Before the app renders: load the products (synced from the company ERP) and everything else the admin manages
// (categories, brands, banners, coupons, store settings, company details, FAQs, policies, page sections).
// There is no sample data: if the products cannot be loaded, a "temporarily unavailable" screen is shown.
const timeout = (promise) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('API timed out')), 20000))])
let [products, storefront] = await Promise.allSettled([timeout(getProducts()), timeout(getStorefront())])
// A sleeping server sometimes misses the first call: try once more before showing the "unavailable" screen
if (products.status === 'rejected') {
  await new Promise((r) => setTimeout(r, 1500))
  ;[products, storefront] = await Promise.allSettled([timeout(getProducts()), storefront.status === 'fulfilled' ? storefront.value : timeout(getStorefront())])
}

const root = createRoot(document.getElementById('root'))

if (products.status === 'rejected') {
  console.error('Products API not reachable.', products.reason)
  const { default: Unavailable } = await import('./Unavailable.jsx')
  root.render(<Unavailable />)
} else {
  setCatalog(products.value)
  const sf = storefront.status === 'fulfilled' && storefront.value.ok ? storefront.value : null
  if (sf) {
    setStoreContent({ categories: sf.categories, brands: sf.brands, banners: sf.banners, settings: sf.settings, coupons: sf.coupons, combos: sf.content?.combos })
    setSiteContent(sf.content)
  }

  const { default: App } = await import('./App.jsx')
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}
