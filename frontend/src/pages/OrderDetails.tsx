import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Order } from '../types/Order'
import '../Checkout.css'

function OrderDetails() {

  const { id } = useParams()
  const { token } = useAuth()

  return <OrderDetailsContent key={`${id}-${token}`} />
}

function OrderDetailsContent() {

  const { id } = useParams()
  const { token } = useAuth()

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<number | null>(null)

  useEffect(() => {

    const controller = new AbortController()

    fetch(`/api/orders/${id}`, {

      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },

      signal: controller.signal

    })

      .then(response => {

        if (response.status === 404) {
          throw new Error('Order not found.')
        }

        if (!response.ok) {
          throw new Error('Could not load order.')
        }

        return response.json()

      })

      .then(data => {

        if (!controller.signal.aborted) {
          setOrder(data)
        }

      })

      .catch(error => {

        if (!controller.signal.aborted) {
          setError(error.message)
        }

      })

      .finally(() => {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      })

    return () => controller.abort()

  }, [id, token])

  async function copyKey(
    key: string,
    itemId: number
  ) {

    try {

      await navigator.clipboard.writeText(key)

      setCopiedId(itemId)

    } catch {

      alert(
        'Could not copy the key. Please copy it manually.'
      )

    }
  }

  if (loading) {

    return (

      <main className="container">
        Loading order...
      </main>

    )
  }

  if (error || !order) {

    return (

      <main className="container">

        <h1>{error || 'Order not found.'}</h1>

        <Link className="back-link" to="/orders">
          Back to my orders
        </Link>

      </main>

    )
  }

  return (

    <main className="container">

      <div className="purchase-success">

        <div className="success-icon">✓</div>

        <h1>
          {order.status === 'paid'
            ? 'Purchase successful!'
            : `Order #${order.id}`}
        </h1>

        <p>Order #{order.id}</p>

        <p>
          {new Date(order.created_at).toLocaleString()}
        </p>

        <span className="order-status">
          {order.status.toUpperCase()}
        </span>

      </div>

      <section className="checkout-panel">

        <h2>Your digital keys</h2>

        <p>

          These are demonstration keys and cannot
          be redeemed on real gaming platforms.

        </p>

        {order.items.map(item => (

          <article className="key-card" key={item.id}>

            <div className="checkout-product">

              <img
                src={item.offer.product.image_url}
                alt={item.offer.product.name}
              />

              <div className="checkout-product-info">

                <strong>
                  {item.offer.product.name}
                </strong>

                <p>

                  {item.offer.product.platform}
                  {' · '}
                  {item.offer.product.region}

                </p>

                <p>
                  Sold by {item.offer.seller.name}
                </p>

              </div>

              <strong>€{item.price}</strong>

            </div>

            <div className="digital-key">

              <code>{item.digital_key.code}</code>

              <button
                className="copy-key-button"
                onClick={() =>
                  copyKey(item.digital_key.code, item.id)
                }
              >

                {copiedId === item.id
                  ? 'Copied!'
                  : 'Copy key'}

              </button>

            </div>

          </article>

        ))}

        <div className="summary-row summary-total">

          <span>Total paid</span>

          <strong>€{order.total}</strong>

        </div>

      </section>

      <div className="order-navigation">

        <Link
          className="continue-shopping"
          to="/orders"
        >
          My orders
        </Link>

        <Link
          className="back-link"
          to="/store"
        >
          Continue shopping
        </Link>

      </div>

    </main>

  )
}

export default OrderDetails