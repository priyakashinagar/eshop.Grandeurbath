import { Steps, Tag } from 'antd'
import { Truck } from 'lucide-react'
import { orderStages, orderStage } from '../../api'
import ProductImage from './ProductImage'
import { inr } from '../../utils/pricing'
import { fmtDate } from '../../utils/search'
import { itemPhoto } from '../../data/shop'

export function StatusTag({ order }) {
  const stage = orderStage(order)
  if (stage < 0) return <Tag color="red" className="!m-0 !font-bold">Cancelled</Tag>
  const colors = ['blue', 'cyan', 'geekblue', 'orange', 'green']
  return <Tag color={colors[stage]} className="!m-0 !font-bold">{orderStages[stage]}</Tag>
}

export function OrderTimeline({ order }) {
  const stage = orderStage(order)
  if (stage < 0) {
    return <p className="rounded-lg bg-[#FFF1F0] px-4 py-3 text-sm font-semibold text-sale">This order was cancelled on {fmtDate(order.cancelledAt || order.createdAt)}. Any online payment is refunded in 5 to 7 working days.</p>
  }
  const s = order.shipment
  const delivered = order.status === 'delivered'
  return (
    <>
      <Steps
        size="small"
        current={stage}
        responsive
        items={orderStages.map((t, i) => ({ title: t, content: i === 0 ? fmtDate(order.createdAt) : i === orderStages.length - 1 && delivered && order.deliveredAt ? fmtDate(order.deliveredAt) : undefined }))}
      />
      {(s || (order.expectedBy && !delivered)) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-lg bg-soft px-4 py-3 text-sm ring-1 ring-line">
          <Truck size={18} className="shrink-0 text-primary-dark" />
          {order.expectedBy && !delivered && <span>Expected delivery by <b className="text-heading">{fmtDate(order.expectedBy)}</b></span>}
          {s?.courier && <span>Courier: <b className="text-heading">{s.courier}</b></span>}
          {s?.awb && <span>Tracking no: <b className="text-heading">{s.awb}</b></span>}
          {s?.trackingUrl && <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-primary-dark">Track on courier website</a>}
        </div>
      )}
      <DispatchInfo order={order} />
    </>
  )
}

// Set by the admin at dispatch: the party picks up the goods itself, or pays the freight on delivery
function DispatchInfo({ order }) {
  const d = order.dispatch
  if (!d || ['delivered', 'cancelled'].includes(order.status)) return null
  if (d.mode === 'party_transport') {
    return (
      <p className="mt-3 rounded-lg bg-[#FFF8E6] px-4 py-3 text-sm ring-1 ring-[#F1D9A0]">
        <b className="text-heading">Your order is packed and ready for dispatch.</b> Please arrange transport for pickup and share the vehicle and driver details with us in advance.
      </p>
    )
  }
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 rounded-lg bg-[#FFF8E6] px-4 py-3 text-sm ring-1 ring-[#F1D9A0]">
      <span>Vehicle: <b className="text-heading">{d.vehicleNo}</b></span>
      <span>Driver: <b className="text-heading">{d.driverName}</b> (<a href={`tel:+91${d.driverPhone}`} className="font-bold text-primary-dark">{d.driverPhone}</a>)</span>
      <span>Freight payable on delivery: <b className="text-heading">{inr(d.freightAmount)}</b></span>
      <span className="w-full">Please arrange unloading at site.</span>
    </div>
  )
}

export function OrderItems({ order }) {
  return (
    <ul className="m-0 list-none divide-y divide-line p-0">
      {order.items.map((it) => (
        <li key={it.id} className="flex items-center gap-3 py-3">
          <ProductImage p={itemPhoto(it)} width={120} className="h-14 w-14 shrink-0 rounded-lg ring-1 ring-line" />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-sm font-semibold text-heading">{it.name}</p>
            <p className="text-xs">{it.brand} · Qty {it.qty}</p>
          </div>
          <p className="text-sm font-bold text-heading">{inr(it.price * it.qty)}</p>
        </li>
      ))}
    </ul>
  )
}

const returnLabels = { requested: 'Return requested', approved: 'Return approved', rejected: 'Return rejected', received: 'Return received', refunded: 'Refunded' }
const returnColors = { requested: 'orange', approved: 'blue', rejected: 'red', received: 'cyan', refunded: 'green' }

// Return and refund progress after delivery or cancellation
export function AfterSaleInfo({ order }) {
  const rr = order.returnRequest
  const rf = order.refund
  if (!rr?.status && !rf?.status) return null
  return (
    <div className="space-y-1 rounded-lg bg-soft px-4 py-3 text-sm ring-1 ring-line">
      {rr?.status && (
        <p className="flex flex-wrap items-center gap-2">
          <Tag color={returnColors[rr.status]} className="!m-0 !font-bold">{returnLabels[rr.status]}</Tag>
          <span>{rr.adminNote || rr.details}</span>
        </p>
      )}
      {rf?.status && (
        <p>
          Refund of <b className="text-heading">{inr(rf.amount)}</b>: {rf.status === 'processed' ? 'processed. It reaches your account in 5 to 7 working days.' : rf.status === 'failed' ? 'could not be completed automatically. Our team will process it manually.' : 'in progress.'}
        </p>
      )}
    </div>
  )
}
