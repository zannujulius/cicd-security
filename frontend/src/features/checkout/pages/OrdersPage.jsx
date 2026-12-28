import { Link } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import Alert from '../../../components/Alert'
import Spinner from '../../../components/Spinner'
import { formatMoney } from '../../../lib/format'
import { useGetOrdersQuery } from '../checkoutApi'

export default function OrdersPage() {
  const { data: orders, isLoading, error } = useGetOrdersQuery()

  if (isLoading) return <Spinner />
  if (error) return <Alert message={errorMessage(error)} />

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your orders</h1>
      {orders.length === 0 && <p className="text-slate-500">No orders yet.</p>}
      <ul className="divide-y rounded-xl bg-white px-4 shadow-sm">
        {orders.map((o) => (
          <li key={o.id} className="flex items-center justify-between py-3 text-sm">
            <Link to={`/orders/${o.id}`} className="font-medium text-indigo-600">Order #{o.id}</Link>
            <span className={o.status === 'paid' ? 'text-green-600' : 'text-amber-600'}>{o.status}</span>
            <span className="font-semibold">{formatMoney(o.totalCents)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
