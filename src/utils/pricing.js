import { coupons, delivery } from '../data/shop'

export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

export const findCoupon = (code) => coupons.find((c) => c.code === String(code || '').trim().toUpperCase())

// Returns { ok, discount, message } for a coupon against a cart subtotal
export function couponDiscount(code, subtotal) {
  const c = findCoupon(code)
  if (!c) return { ok: false, discount: 0, message: 'This coupon code is not valid' }
  if (subtotal < c.min) return { ok: false, discount: 0, message: `Add ${inr(c.min - subtotal)} more to use ${c.code}` }
  const raw = c.type === 'flat' ? c.value : (subtotal * c.value) / 100
  const discount = Math.round(Math.min(raw, c.max ?? raw, subtotal))
  return { ok: true, discount, message: `${c.code} applied. You save ${inr(discount)}` }
}

// Freight: x = road KM from our warehouse / 100, rounded up (at least 1; the server sends it as "units" for a pincode).
// The charge is the higher of x * 2% of the order value and x * ₹50 (numbers from the admin settings).
export const freightFor = (units, orderValue) =>
  Math.round(Math.max((units * delivery.freightPct * orderValue) / 100, units * delivery.freightPerUnit))

// rows: [{ product, qty }]. Prices are GST inclusive, GST is shown as a breakup.
// pin: the delivery pincode check ({ units, km }); without it the delivery charge is not known yet.
export function summarize(rows, couponCode, pin) {
  const mrpTotal = rows.reduce((s, r) => s + r.product.mrp * r.qty, 0)
  const subtotal = rows.reduce((s, r) => s + r.product.price * r.qty, 0)
  const coupon = couponCode ? couponDiscount(couponCode, subtotal) : null
  const couponOff = coupon?.ok ? coupon.discount : 0
  const afterCoupon = subtotal - couponOff
  const units = pin?.ok !== false && pin?.units
  const shipping = rows.length && units ? freightFor(units, afterCoupon) : 0
  const total = afterCoupon + shipping
  const gst = Math.round(afterCoupon - afterCoupon / (1 + delivery.gstRate / 100))
  return {
    count: rows.reduce((n, r) => n + r.qty, 0),
    mrpTotal,
    subtotal,
    mrpDiscount: mrpTotal - subtotal,
    coupon,
    couponOff,
    shipping,
    gst,
    taxable: afterCoupon - gst,
    total,
    savings: mrpTotal - subtotal + couponOff,
    freightPending: rows.length > 0 && !units, // pincode needed to work out the delivery charge
    freightKm: units ? pin.km : null,
  }
}
