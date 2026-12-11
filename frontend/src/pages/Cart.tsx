import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

import '../Cart.css'
import '../Inventory.css'

function Cart() {

  const { user, loading } = useAuth()

  const {
    items,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalPrice,
    totalItems
  } = useCart()

  if (items.length === 0) {

    return (

      <main className="container">

        <div className="empty-cart">

          <h1>Your cart is empty</h1>

          <p>Discover games and find your next adventure.</p>

          <Link className="continue-shopping" to="/store">
            Browse games
          </Link>

        </div>

      </main>

    )
  }

  return (

    <main className="container">

      <Link className="back-link" to="/store">
        ← Continue shopping
      </Link>

      <h1>Shopping cart ({totalItems})</h1>

      <div className="cart-layout">

        <section className="cart-items">

          {items.map(item => (

            <article
              className="cart-item"
              key={item.offerId}
            >

              <Link to={`/product/${item.productId}`}>

                <img
                  className="cart-image"
                  src={item.image}
                  alt={item.name}
                />

              </Link>

              <div className="cart-item-info">

                <Link
                  className="cart-product-name"
                  to={`/product/${item.productId}`}
                >
                  {item.name}
                </Link>

                <p>{item.platform} · {item.region}</p>

                <p>Sold by {item.seller}</p>

                {item.stock !== undefined && (

                  <span
                    className={
                      `stock-status ${
                        item.stock > 0
                          ? 'in-stock'
                          : 'out-of-stock'
                      }`
                    }
                  >

                    {item.stock > 0
                      ? `${item.stock} keys available when added`
                      : 'Out of stock'}

                  </span>

                )}

                <div className="quantity-controls">

                  <button
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                    onClick={() =>
                      updateQuantity(
                        item.offerId,
                        item.quantity - 1
                      )
                    }
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    disabled={
                      item.quantity >= Math.min(
                        item.stock ?? 10,
                        10
                      )
                    }
                    aria-label="Increase quantity"
                    onClick={() =>
                      updateQuantity(
                        item.offerId,
                        item.quantity + 1
                      )
                    }
                  >
                    +
                  </button>

                </div>

              </div>

              <div className="cart-item-actions">

                <strong>

                  €{(
                    Number(item.price) *
                    item.quantity
                  ).toFixed(2)}

                </strong>

                <button
                  className="remove-button"
                  onClick={() =>
                    removeFromCart(item.offerId)
                  }
                >

                  Remove

                </button>

              </div>

            </article>

          ))}

          <button
            className="clear-cart-button"
            onClick={clearCart}
          >
            Clear cart
          </button>

        </section>

        <aside className="order-summary">

          <h2>Order summary</h2>

          <div className="summary-row">

            <span>Items ({totalItems})</span>

            <span>€{totalPrice.toFixed(2)}</span>

          </div>

          <div className="summary-row summary-total">

            <span>Total</span>

            <strong>€{totalPrice.toFixed(2)}</strong>

          </div>

          {loading ? (

            <p>Checking your account...</p>

          ) : user ? (

            <>

              <Link
                className="continue-shopping checkout-button"
                to="/checkout"
                style={{ textAlign: 'center' }}
              >
                Continue to checkout
              </Link>

              <p className="purchase-note">
                Signed in as {user.name}.
              </p>

            </>

          ) : (

            <>

              <Link
                className="continue-shopping checkout-button"
                to="/login?next=cart"
                style={{ textAlign: 'center' }}
              >
                Sign in to checkout
              </Link>

              <p className="purchase-note">
                You need an account to complete your purchase.
              </p>

            </>

          )}

          <p className="purchase-note">
            Prices and stock are verified during checkout.
          </p>

        </aside>

      </div>

    </main>

  )
}

export default Cart