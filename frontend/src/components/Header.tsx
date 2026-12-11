import {
  Link,
  NavLink,
  useNavigate,
  useSearchParams
} from 'react-router-dom'

import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

import Icon from './Icon'
import '../Header.css'

function Header() {

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const { totalItems } = useCart()
  const { user, logout, loading } = useAuth()

  const search = searchParams.get('search') || ''

  function handleSearch(value: string) {

    const params = new URLSearchParams()

    if (value) {
      params.set('search', value)
    }

    navigate(`/store?${params.toString()}`, {
      replace: true
    })
  }

  async function handleLogout() {

    try {

      await logout()
      navigate('/store')

    } catch {

      alert('Could not log out. Please try again.')

    }
  }

  return (

    <header className="market-header">

      <div className="market-header-main">

        <Link className="brand-logo" to="/">

          <div className="brand-symbol">

            <span />
            <span />
            <span />
            <span />

          </div>

          <span>eneba</span>

        </Link>

        <div className="global-search">

          <Icon name="search" />

          <input
            type="search"
            placeholder="Search for games..."
            aria-label="Search for games"
            value={search}
            onChange={event =>
              handleSearch(event.target.value)
            }
          />

        </div>

        <div className="market-header-actions">

          <Link
            className="header-action"
            to="/cart"
          >

            <div className="cart-icon-wrapper">

              <Icon name="cart" />

              {totalItems > 0 && (

                <span className="cart-counter">
                  {totalItems}
                </span>

              )}

            </div>

            <span>Cart</span>

          </Link>

          {!loading && (

            user ? (

              <>

                <Link
                  className="header-action"
                  to="/orders"
                >

                  <Icon name="orders" />

                  <span>My orders</span>

                </Link>

                <div className="header-action account-name">

                  <Icon name="user" />

                  <span>{user.name}</span>

                </div>

                <button
                  className="header-action"
                  onClick={handleLogout}
                >

                  <Icon name="logout" />

                  <span>Logout</span>

                </button>

              </>

            ) : (

              <Link
                className="header-action"
                to="/login"
              >

                <Icon name="user" />

                <span>Sign in</span>

              </Link>

            )

          )}

        </div>

      </div>

      <nav
        className="market-navigation"
        aria-label="Main navigation"
      >

        <div className="market-navigation-content">

          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/store">
            <Icon name="gamepad" />
            All games
          </NavLink>

          <Link to="/store?platform=Steam">
            Steam
          </Link>

          <Link to="/store?platform=Rockstar">
            Rockstar
          </Link>

          <Link to="/store?platform=PC">
            PC
          </Link>

        </div>

      </nav>

    </header>

  )
}

export default Header