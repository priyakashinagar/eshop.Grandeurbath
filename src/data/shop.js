// Store catalogue. Everything here is filled at start-up from the backend (main.jsx): products from
// GET /api/products (synced from the company ERP), categories, brands, banners, coupons and combos from
// GET /api/storefront. There is no built-in product data; only delivery defaults and UI text live here.

// Freight: for every freightKmUnit km of road distance (or part of it), the higher of freightPct % of the order or ₹freightPerUnit
export const delivery = { codEnabled: false, codLimit: 50000, freightKmUnit: 100, freightPct: 2, freightPerUnit: 50, gstRate: 18, returnDays: 7, announcement: '', paymentMode: 'mock' }

// Top-level groups shown in the navigation, each with its sub-categories (from the admin / ERP categories)
export const groups = []

export const subcategories = []
const rebuildSubs = () => subcategories.splice(0, subcategories.length, ...groups.flatMap((g) => g.subs.map((s) => ({ ...s, group: g.key, groupLabel: g.label }))))
rebuildSubs()
export const findGroup = (key) => groups.find((g) => g.key === key)
export const findSub = (key) => subcategories.find((s) => s.key === key)

export const brands = []

// Never load images from this computer or the local network (e.g. an ERP photo saved as http://localhost:5173/...):
// browsers ask the shopper for permission to "access other apps and services on this device" for those.
const LOCAL_HOST = /^(https?:)?\/\/(localhost|127(\.\d{1,3}){3}|0\.0\.0\.0|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|\[::1\])(?=[:/]|$)/i
// http:// photos are blocked on the https website (mixed content), so they are asked for over https
export const safeImg = (src) => (src && !LOCAL_HOST.test(src) ? src.replace(/^http:\/\//i, 'https://') : undefined)

// Brand logos kept in public/brands, used when the admin has not uploaded a logo for that brand
const BRAND_LOGOS = {
  kohler: '/brands/kohler.jpeg',
  delta: '/brands/delta.jpeg',
  brizo: '/brands/brizo.jpeg',
  duravit: '/brands/duravit.jpeg',
  acquaviva: '/brands/acquaviva.jpeg',
  'apl apollo': '/brands/apl-apollo.jpeg',
  oyster: '/brands/oyster.jpeg',
  kerovit: '/brands/kerovit.jpeg',
  geberit: '/brands/geberit.jpeg',
  gebreit: '/brands/geberit.jpeg', // the ERP spells it "Gebreit"
  purever: '/brands/purever.jpeg',
  roca: '/brands/roca.jpeg',
  vitra: '/brands/vitra.jpeg',
  // Name tiles in the store's style (not the brands' official logos); an uploaded logo in Admin > Brands replaces them
  vyomh: '/brands/vyomh.svg',
  schell: '/brands/schell.svg',
  plato: '/brands/plato.svg',
  amari: '/brands/amari.svg',
  viega: '/brands/viega.svg',
  geze: '/brands/geze.svg',
}
// Partner brands with a logo but no products in the catalogue: shown in the brand strip without a link
const PARTNER_BRANDS = [
  { name: 'APL Apollo', logo: '/brands/apl-apollo.jpeg', logoZoom: 1.4 },
  { name: 'Oyster LifeStyle', logo: '/brands/oyster.jpeg' },
]
// ERP labels that are not brands (loose items); kept off the brand strip
const NOT_BRANDS = new Set(['misc/local', 'misc', 'general', 'local'])
const isBrand = (name) => !NOT_BRANDS.has(String(name).toLowerCase().replace(/\s+/g, ''))
const logoFor = (name) => BRAND_LOGOS[String(name).toLowerCase()]
// Some logo files have wide empty margins (square images) or fill the whole frame; this evens them out in the strip
const LOGO_ZOOM = { '/brands/kohler.jpeg': 2.1, '/brands/brizo.jpeg': 1.8, '/brands/kerovit.jpeg': 1.9, '/brands/purever.jpeg': 1.5, '/brands/apl-apollo.jpeg': 1.4, '/brands/vitra.jpeg': 0.75 }

// Filled once at start-up. The array is updated in place so every import sees the same list.
export const products = []

// Real products from the company catalogue carry fewer details than hand-made ones; fill what the pages expect
const hasDims = (d) => Array.isArray(d) && d.length === 3 && d.every((x) => x > 0)
export function normalizeProduct(p) {
  const finish = p.color || p.finish
  const extra = [p.series && `${p.series} series`, finish && `${finish} finish`].filter(Boolean).join(', ')
  return {
    ...p,
    images: (p.images || []).map(safeImg).filter(Boolean),
    img: safeImg(p.img) || (p.images || []).map(safeImg).find(Boolean),
    finish,
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    sold: Number(p.sold) || 0,
    added: p.added || '',
    dims: hasDims(p.dims) ? p.dims : null,
    weight: p.weight || null,
    desc: p.desc || `${p.name} by ${p.brand}${extra ? ` (${extra})` : ''}. 100% genuine product with manufacturer warranty and a proper GST invoice from Grandeur Bath.`,
    highlights: p.highlights?.length
      ? p.highlights
      : [`Genuine ${p.brand} product`, p.type && `Type: ${p.type}`, finish && `Finish: ${finish}`, p.series && `Series: ${p.series}`, 'GST invoice with every order'].filter(Boolean),
  }
}

export function setCatalog(list) {
  products.splice(0, products.length, ...(list || []).map(normalizeProduct))
}

export const findProduct = (id) => products.find((p) => p.id === id || p.code === id)

// Older orders of ERP products were saved without a photo: fall back to the product's current photo
export const itemPhoto = (it) => (it.images?.length || it.art ? it : { ...it, images: findProduct(it.id)?.images || [] })

// Home page banners, from the admin panel (Banners)
export const heroSlides = []
export const sideBanners = []

export const trustBadges = [
  { icon: 'approval', title: 'Secure Payment', text: 'UPI, cards and net banking' },
  { icon: 'guarantee', title: '100% Genuine', text: 'Manufacturer warranty' },
  { icon: 'package', title: 'Easy Returns', text: '7 day replacement' },
  { icon: 'receipt', title: 'GST Billing', text: 'Claim input tax credit' },
]

// Active coupons and combo offers, from the admin panel
export const coupons = []
export const combos = []

export const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
]

// Replaces the built-in store content with what the admin manages in the backend (called once in main.jsx).
// Arrays are updated in place so every import sees the new values; anything missing keeps its default.
const fill = (target, list) => Array.isArray(list) && target.splice(0, target.length, ...list)
const groupIcons = { bathtub: 'bathtub', 'water-tank': 'water', bathroom: 'shower', plumbing: 'wrench' }

export function setStoreContent({ categories, brands: brandList, banners, settings, coupons: couponList, combos: comboList } = {}) {
  if (Array.isArray(categories)) {
    fill(
      groups,
      categories.map((g) => ({
        key: g.key,
        label: g.label,
        text: g.text || '',
        icon: groupIcons[g.key] || 'layers',
        img: safeImg(g.image),
        art: g.art,
        subs: (g.subs || []).map((x) => ({ key: x.key, label: x.label, img: safeImg(x.image), art: x.art })),
      })),
    )
    rebuildSubs()
  }
  if (Array.isArray(brandList)) {
    const list = brandList.filter((b) => isBrand(b.name)).map((b) => ({ name: b.name, note: b.note || '', color: b.color || '#1C1C1C', logo: safeImg(b.logo) || logoFor(b.name), logoZoom: b.logo ? 1 : LOGO_ZOOM[logoFor(b.name)] || 1 }))
    const partners = PARTNER_BRANDS.filter((x) => !list.some((b) => b.name.toLowerCase() === x.name.toLowerCase())).map((x) => ({ ...x, note: '', color: '#1C1C1C', partner: true }))
    // Brands with a logo first, keeping the admin order inside each part
    fill(brands, [...list.filter((b) => b.logo), ...list.filter((b) => !b.logo), ...partners])
  }
  fill(heroSlides, banners?.hero?.map((b) => ({ img: safeImg(b.image), tag: b.tag || '', title: b.title, text: b.text || '', cta: { label: b.ctaLabel || 'Shop now', to: b.ctaLink || '/products' } })))
  fill(sideBanners, banners?.side?.map((b) => ({ title: b.title, text: b.text || '', to: b.ctaLink || '/products', img: safeImg(b.image), art: b.art, bg: b.bg || 'from-[#FBF5E8] to-[#F1DFB8]' })))
  fill(coupons, couponList)
  fill(combos, comboList)
  if (settings) {
    Object.assign(delivery, {
      codEnabled: Boolean(settings.codEnabled),
      codLimit: settings.codLimit ?? delivery.codLimit,
      freightKmUnit: settings.freightKmUnit ?? delivery.freightKmUnit,
      freightPct: settings.freightPct ?? delivery.freightPct,
      freightPerUnit: settings.freightPerUnit ?? delivery.freightPerUnit,
      gstRate: settings.gstRate ?? delivery.gstRate,
      returnDays: settings.returnDays ?? delivery.returnDays,
      announcement: settings.announcement || '',
      paymentMode: settings.paymentMode || delivery.paymentMode,
    })
    const returns = trustBadges.find((b) => b.icon === 'package')
    if (returns) returns.text = `${delivery.returnDays} day replacement`
  }
}
