// Store catalogue. Everything here is filled at start-up from the backend (main.jsx): products from
// GET /api/products (synced from the company ERP), categories, brands, banners, coupons and combos from
// GET /api/storefront. There is no built-in product data; only delivery defaults and UI text live here.

export const delivery = { freeAbove: 999, charge: 99, codLimit: 50000, gstRate: 18, returnDays: 7, announcement: '', paymentMode: 'mock' }

// Top-level groups shown in the navigation, each with its sub-categories (from the admin / ERP categories)
export const groups = []

export const subcategories = []
const rebuildSubs = () => subcategories.splice(0, subcategories.length, ...groups.flatMap((g) => g.subs.map((s) => ({ ...s, group: g.key, groupLabel: g.label }))))
rebuildSubs()
export const findGroup = (key) => groups.find((g) => g.key === key)
export const findSub = (key) => subcategories.find((s) => s.key === key)

export const brands = []

// Filled once at start-up. The array is updated in place so every import sees the same list.
export const products = []

// Real products from the company catalogue carry fewer details than hand-made ones; fill what the pages expect
const hasDims = (d) => Array.isArray(d) && d.length === 3 && d.every((x) => x > 0)
export function normalizeProduct(p) {
  const finish = p.color || p.finish
  const extra = [p.series && `${p.series} series`, finish && `${finish} finish`].filter(Boolean).join(', ')
  return {
    ...p,
    images: p.images || [],
    img: p.img || p.images?.[0],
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

// Home page banners, from the admin panel (Banners)
export const heroSlides = []
export const sideBanners = []

export const trustBadges = [
  { icon: 'delivery', title: 'Free Shipping', text: 'On orders above ₹999' },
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
        img: g.image,
        art: g.art,
        subs: (g.subs || []).map((x) => ({ key: x.key, label: x.label, img: x.image, art: x.art })),
      })),
    )
    rebuildSubs()
  }
  fill(brands, brandList?.map((b) => ({ name: b.name, note: b.note || '', color: b.color || '#1C1C1C', logo: b.logo })))
  fill(heroSlides, banners?.hero?.map((b) => ({ img: b.image, tag: b.tag || '', title: b.title, text: b.text || '', cta: { label: b.ctaLabel || 'Shop now', to: b.ctaLink || '/products' } })))
  fill(sideBanners, banners?.side?.map((b) => ({ title: b.title, text: b.text || '', to: b.ctaLink || '/products', img: b.image, art: b.art, bg: b.bg || 'from-[#FBF5E8] to-[#F1DFB8]' })))
  fill(coupons, couponList)
  fill(combos, comboList)
  if (settings) {
    Object.assign(delivery, {
      freeAbove: settings.freeAbove ?? delivery.freeAbove,
      charge: settings.deliveryCharge ?? delivery.charge,
      codLimit: settings.codLimit ?? delivery.codLimit,
      gstRate: settings.gstRate ?? delivery.gstRate,
      returnDays: settings.returnDays ?? delivery.returnDays,
      announcement: settings.announcement || '',
      paymentMode: settings.paymentMode || delivery.paymentMode,
    })
    trustBadges[0].text = `On orders above ₹${delivery.freeAbove.toLocaleString('en-IN')}`
    trustBadges[3].text = `${delivery.returnDays} day replacement`
  }
}
