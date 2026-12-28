import { Link, useParams } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import Alert from '../../../components/Alert'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { usePayMutation } from '../../payments/paymentsApi'
import { useGetOrderQuery } from '../checkoutApi'
import OrderSummary from '../components/OrderSummary'

export default function OrderPage() {
  const { id } = useParams()
  const { data: order, isLoading, error } = useGetOrderQuery(id)
  const [pay, payState] = usePayMutation()

  if (isLoading) return <Spinner />
  if (error) return <Alert message={errorMessage(error)} />

  const paid = order.status === 'paid'
  return (
    <div className="mx-auto max-w-lg space-y-4">
      {paid ? (
        <Alert type="success" message={`Payment successful — order #${order.id} is paid. Thank you!`} />
      ) : (
        <Alert message={`Order #${order.id} is awaiting payment.`} />
      )}
      <OrderSummary items={order.items} totalCents={order.totalCents} />
      <Alert message={payState.error && errorMessage(payState.error)} />
      {!paid && (
        <Button onClick={() => pay(order.id)} disabled={payState.isLoading} className="w-full">
          Pay now
        </Button>
      )}
      <Link to="/" className="block text-center text-sm text-indigo-600">Continue shopping</Link>
    </div>
  )
}
