import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useGetMeQuery } from './features/auth/authApi'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import CartPage from './features/cart/pages/CartPage'
import CheckoutPage from './features/checkout/pages/CheckoutPage'
import OrderPage from './features/checkout/pages/OrderPage'
import OrdersPage from './features/checkout/pages/OrdersPage'
import AddProductPage from './features/products/pages/AddProductPage'
import ProductsPage from './features/products/pages/ProductsPage'

export default function App() {
  useGetMeQuery() // restores the session on page load; result lands in the auth slice

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/products/new" element={<AddProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}
