import Button from '../../../components/Button'
import { formatMoney } from '../../../lib/format'

export default function CartItem({ item, onQuantityChange, onRemove }) {
  return (
    <li className="flex items-center gap-4 py-3">
      <div className="flex-1">
        <p className="font-medium">{item.name}</p>
        <p className="text-sm text-slate-500">{formatMoney(item.priceCents)} each</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label="Decrease quantity" disabled={item.quantity <= 1}
          onClick={() => onQuantityChange(item.productId, item.quantity - 1)}>−</Button>
        <span className="w-6 text-center" data-testid="quantity">{item.quantity}</span>
        <Button variant="secondary" aria-label="Increase quantity" disabled={item.quantity >= 99}
          onClick={() => onQuantityChange(item.productId, item.quantity + 1)}>+</Button>
      </div>
      <span className="w-24 text-right font-semibold">{formatMoney(item.priceCents * item.quantity)}</span>
      <Button variant="danger" onClick={() => onRemove(item.productId)}>Remove</Button>
    </li>
  )
}
