import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import Alert from '../../../components/Alert'
import Button from '../../../components/Button'
import Spinner from '../../../components/Spinner'
import { formatMoney } from '../../../lib/format'
import { useGetCartQuery, useRemoveCartItemMutation, useUpdateCartItemMutation } from '../cartApi'
import CartItem from '../components/CartItem'

export default function CartPage() {
  const navigate = useNavigate()
  const { data: cart, isLoading, error } = useGetCartQuery()
  const [updateItem] = useUpdateCartItemMutation()
  const [removeItem] = useRemoveCartItemMutation()

  if (isLoading) return <Spinner />
  if (error) return <Alert message={errorMessage(error)} />

  if (cart.items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-slate-500">Your cart is empty.</p>
        <Link to="/" className="text-indigo-600">Browse products</Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your cart</h1>
      <ul className="divide-y rounded-xl bg-white px-4 shadow-sm">
        {cart.items.map((item) => (
          <CartItem
            key={item.productId}
            item={item}
            onQuantityChange={(productId, quantity) => updateItem({ productId, quantity })}
            onRemove={removeItem}
          />
        ))}
      </ul>
      <div className="flex items-center justify-between">
        <p className="text-lg">Total: <strong>{formatMoney(cart.totalCents)}</strong></p>
        <Button onClick={() => navigate('/checkout')}>Checkout</Button>
      </div>
    </div>
  )
}
