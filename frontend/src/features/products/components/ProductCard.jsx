import Button from '../../../components/Button'
import { formatMoney } from '../../../lib/format'

export default function ProductCard({ product, onAdd, adding }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm">
      {product.imageUrl ? (
        <img src={product.imageUrl} alt={product.name} className="h-40 w-full object-cover" />
      ) : (
        <div className="flex h-40 items-center justify-center bg-slate-100 text-4xl">🛍️</div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="font-semibold">{product.name}</h2>
        <p className="flex-1 text-sm text-slate-500">{product.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-bold">{formatMoney(product.priceCents)}</span>
          <Button onClick={() => onAdd(product.id)} disabled={adding}>Add to cart</Button>
        </div>
      </div>
    </article>
  )
}
