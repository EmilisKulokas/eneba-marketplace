import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import '../Checkout.css'

interface PaymentAttempt {
  key: string
  fingerprint: string
}

function Checkout() {

  const { user, token } = useAuth()

  const {
    items,
    totalPrice,
    totalItems,
    clearCart
  } = useCart()

  const navigate = useNavigate()

  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const processingRef = useRef(false)

  async function handlePayment() {

    if (
      processingRef.current ||
      !token ||
      !user ||
      items.length === 0
    ) {
      return
    }

    processingRef.current = true

    setProcessing(true)
    setError('')

    try {

      const paymentItems = items
        .map(item => ({
          offer_id: item.offerId,
          quantity: item.quantity
        }))
        .sort((a, b) => a.offer_id - b.offer_id)

      const fingerprint = JSON.stringify(paymentItems)

      const storageKey = `marketplace-payment-${user.id}`

      const savedAttempt = localStorage.getItem(storageKey)

      let attempt: PaymentAttempt | null = null

      if (savedAttempt) {
        try {
          attempt = JSON.parse(savedAttempt)
        } catch {
          attempt = null
        }
      }

      if (
        attempt &&
        attempt.fingerprint !== fingerprint
      ) {
        throw new Error(
          'An earlier payment is unresolved. Restore the original cart and retry it before starting a different purchase.'
        )
      }

      if (!attempt) {

        attempt = {
          key: crypto.randomUUID(),
          fingerprint
        }

        localStorage.setItem(
          storageKey,
          JSON.stringify(attempt)
        )
      }

      const response = await fetch('/api/checkout', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          idempotency_key: attempt.key,
          items: paymentItems
        })

      })

      const data = await response.json()

      if (!response.ok) {

        // Validation errors mean the purchase was rejected
        if (response.status === 422) {
          localStorage.removeItem(storageKey)
        }

        throw new Error(
          data.message || 'Payment failed.'
        )
      }

      clearCart()

      localStorage.removeItem(storageKey)

      navigate(`/orders/${data.order.id}`, {
        replace: true
      })

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )

    } finally {

      processingRef.current = false
      setProcessing(false)

    }
  }

  if (items.length === 0) {

    return (

      <main className="container">

        <h1>Your cart is empty</h1>

        <Link className="continue-shopping" to="/store">
          Browse games
        </Link>

      </main>

    )
  }

  return (

    <main className="container">

      <Link className="back-link" to="/cart">
        ← Back to cart
      </Link>

      <h1>Checkout</h1>

      <div className="checkout-layout">

        <section>

          <div className="checkout-panel">

            <h2>Customer information</h2>

            <p>Name: {user?.name}</p>
            <p>Email: {user?.email}</p>

          </div>

          <div className="checkout-panel">

            <h2>Payment method</h2>

            <div className="payment-method">

              <strong>Simulated payment</strong>

              <p>
                This is a demonstration marketplace.
                No real money will be charged.
              </p>

            </div>

          </div>

          <div className="checkout-panel">

            <h2>Your products</h2>

            {items.map(item => (

              <div
                className="checkout-product"
                key={item.offerId}
              >

                <img
                  src={item.image}
                  alt={item.name}
                />

                <div className="checkout-product-info">

                  <strong>{item.name}</strong>

                  <p>Sold by {item.seller}</p>

                  <p>Quantity: {item.quantity}</p>

                </div>

                <strong>
                  €{(
                    Number(item.price) * item.quantity
                  ).toFixed(2)}
                </strong>

              </div>

            ))}

          </div>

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

          {error && (

            <div className="checkout-error" role="alert">

              <p>{error}</p>

              <Link className="back-link" to="/orders">
                Check your order history
              </Link>

            </div>

          )}

          <button
            className="buy-button checkout-button"
            disabled={processing}
            onClick={handlePayment}
          >

            {processing
              ? 'Processing payment...'
              : `Simulate payment — €${totalPrice.toFixed(2)}`}

          </button>

          <p className="purchase-note">
            Digital keys will be delivered immediately
            after a successful purchase.
          </p>

          <p className="purchase-note">
            Final prices and availability are verified
            by the server.
          </p>

          <p className="purchase-note">
            Duplicate payment protection enabled.
          </p>

        </aside>

      </div>

    </main>

  )
}

export default Checkout