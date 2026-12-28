import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import ProductForm from '../components/ProductForm'
import { useAddProductMutation } from '../productsApi'

export default function AddProductPage() {
  const navigate = useNavigate()
  const [addProduct, { isLoading, error }] = useAddProductMutation()

  const onSubmit = async (product) => {
    const result = await addProduct(product)
    if (!result.error) navigate('/')
  }

  return <ProductForm onSubmit={onSubmit} isLoading={isLoading} error={error && errorMessage(error)} />
}
