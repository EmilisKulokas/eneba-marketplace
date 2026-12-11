import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Order } from '../types/Order'
import '../Checkout.css'

function Orders() {

  const { token } = useAuth()

  return <OrdersContent key={token} />
}

function OrdersContent() {

  const { token } = useAuth()

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const controller = new AbortController()

    fetch('/api/orders', {

      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },

      signal: controller.signal

    })

      .then(response => {

        if (!response.ok) {
          throw new Error('Could not load orders.')
        }

        return response.json()

      })

      .then(data => {

        if (!controller.signal.aborted) {
          setOrders(data)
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

  }, [token])

  return (

    <main className="container">

      <h1>My orders</h1>

      {loading && <p>Loading orders...</p>}

      {error && (

        <p className="checkout-error" role="alert">
          {error}
        </p>

      )}

      {!loading && !error && orders.length === 0 && (

        <div className="empty-cart">

          <h2>No orders yet</h2>

          <p>Your purchases will appear here.</p>

          <Link className="continue-shopping" to="/store">
            Browse games
          </Link>

        </div>

      )}

      {!loading && !error && orders.map(order => (

        <article className="order-card" key={order.id}>

          <div className="order-card-header">

            <div>

              <h2>Order #{order.id}</h2>

              <p>
                {new Date(order.created_at).toLocaleString()}
              </p>

            </div>

            <span className="order-status">
              {order.status.toUpperCase()}
            </span>

          </div>

          {order.items.map(item => (

            <div className="checkout-product" key={item.id}>

              <img
                src={item.offer.product.image_url}
                alt={item.offer.product.name}
              />

              <div className="checkout-product-info">

                <strong>
                  {item.offer.product.name}
                </strong>

                <p>
                  Sold by {item.offer.seller.name}
                </p>

              </div>

              <strong>€{item.price}</strong>

            </div>

          ))}

          <div className="order-card-footer">

            <strong>Total: €{order.total}</strong>

            <Link
              className="continue-shopping"
              to={`/orders/${order.id}`}
            >

              View order and keys

            </Link>

          </div>

        </article>

      ))}

    </main>

  )
}

export default Orders