import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import Alert from '../../../components/Alert'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { formatMoney } from '../../../lib/format'
import { useGetCartQuery } from '../../cart/cartApi'
import { usePayMutation } from '../../payments/paymentsApi'
import { useCheckoutMutation } from '../checkoutApi'
import OrderSummary from '../components/OrderSummary'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { data: cart, isLoading } = useGetCartQuery()
  const [checkout, checkoutState] = useCheckoutMutation()
  const [pay, payState] = usePayMutation()

  const busy = checkoutState.isLoading || payState.isLoading
  const error = checkoutState.error || payState.error

  // 1) turn the cart into an order, 2) pay for it (mock), 3) show the result.
  // If payment fails the order stays "pending" and can be paid from its page.
  const onPay = async () => {
    const order = await checkout()
    if (order.error) return
    await pay(order.data.id)
    navigate(`/orders/${order.data.id}`)
  }

  if (isLoading) return <Spinner />
  if (!cart || cart.items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-slate-500">Nothing to check out.</p>
        <Link to="/" className="text-indigo-600">Browse products</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <OrderSummary items={cart.items} totalCents={cart.totalCents} />
      <p className="text-xs text-slate-400">This is a demo — no real payment is taken.</p>
      <Alert message={error && errorMessage(error)} />
      <Button onClick={onPay} disabled={busy} className="w-full">
        {busy ? 'Processing…' : `Pay ${formatMoney(cart.totalCents)}`}
      </Button>
    </div>
  )
}
