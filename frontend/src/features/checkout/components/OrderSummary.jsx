import { formatMoney } from '../../../lib/format'

// Works for both a cart ({items, totalCents}) and an order
export default function OrderSummary({ items, totalCents }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <ul className="divide-y">
        {items.map((i) => (
          <li key={i.productId} className="flex justify-between py-2 text-sm">
            <span>{i.name} × {i.quantity}</span>
            <span>{formatMoney(i.priceCents * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between border-t pt-3 font-bold">
        <span>Total</span>
        <span>{formatMoney(totalCents)}</span>
      </p>
    </div>
  )
}
