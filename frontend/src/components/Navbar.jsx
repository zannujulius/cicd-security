import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useLogoutMutation } from '../features/auth/authApi'
import { selectUser } from '../features/auth/authSlice'
import { useGetCartQuery } from '../features/cart/cartApi'

const linkClass = ({ isActive }) =>
  `text-sm ${isActive ? 'font-semibold text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`

export default function Navbar() {
  const user = useSelector(selectUser)
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  // only fetch the cart when logged in
  const { data: cart } = useGetCartQuery(undefined, { skip: !user })
  const count = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0

  const onLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
        <Link to="/" className="mr-auto text-lg font-bold text-indigo-600">Mini Shop</Link>
        <NavLink to="/" end className={linkClass}>Products</NavLink>
        {user ? (
          <>
            <NavLink to="/products/new" className={linkClass}>Add product</NavLink>
            <NavLink to="/orders" className={linkClass}>Orders</NavLink>
            <NavLink to="/cart" className={linkClass}>Cart ({count})</NavLink>
            <span className="text-sm text-slate-400">{user.name}</span>
            <button onClick={onLogout} className="text-sm text-slate-600 hover:text-red-600">Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <NavLink to="/register" className={linkClass}>Register</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}
