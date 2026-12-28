import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import Alert from '../../../components/Alert'
import Spinner from '../../../components/Spinner'
import { selectUser } from '../../auth/authSlice'
import { useAddToCartMutation } from '../../cart/cartApi'
import ProductCard from '../components/ProductCard'
import { useGetProductsQuery } from '../productsApi'

export default function ProductsPage() {
  const user = useSelector(selectUser)
  const navigate = useNavigate()
  const { data: products, isLoading, error } = useGetProductsQuery()
  const [addToCart, { isLoading: adding, error: addError }] = useAddToCartMutation()
  const [added, setAdded] = useState(null)

  const onAdd = async (productId) => {
    if (!user) return navigate('/login')
    const result = await addToCart({ productId })
    if (!result.error) {
      setAdded(products.find((p) => p.id === productId).name)
      setTimeout(() => setAdded(null), 2000)
    }
  }

  if (isLoading) return <Spinner />
  if (error) return <Alert message={errorMessage(error)} />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        {added && <span className="text-sm text-green-600">Added “{added}” to cart</span>}
      </div>
      <Alert message={addError && errorMessage(addError)} />
      {products.length === 0 && <p className="text-slate-500">No products yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} adding={adding} />
        ))}
      </div>
    </div>
  )
}
