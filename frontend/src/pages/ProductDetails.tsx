import { useEffect, useState } from 'react'
import {
  Link,
  useParams,
  useNavigate
} from 'react-router-dom'

import { useCart } from '../context/CartContext'
import '../Inventory.css'

interface Seller {
  id: number
  name: string
  rating: string | number
}

interface Offer {
  id: number
  price: string
  available_stock: number
  seller: Seller
}

interface Product {
  id: number
  name: string
  description: string
  platform: string
  region: string
  image_url: string
  offers: Offer[]
}

function ProductDetails() {

  const { id } = useParams()

  return <ProductDetailsContent key={id} />
}

function ProductDetailsContent() {

  const { id } = useParams()
  const navigate = useNavigate()

  const { addToCart, items } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const controller = new AbortController()

    fetch(`/api/products/${id}`, {

      signal: controller.signal,

      headers: {
        Accept: 'application/json'
      }

    })

      .then(response => {

        if (response.status === 404) {
          throw new Error('Product not found.')
        }

        if (!response.ok) {
          throw new Error('Could not load product.')
        }

        return response.json()

      })

      .then(data => {

        if (!controller.signal.aborted) {
          setProduct(data)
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

  }, [id])

  if (loading) {

    return (

      <main className="container">
        Loading product...
      </main>

    )
  }

  if (error || !product) {

    return (

      <main className="container">

        <h1>{error || 'Product not found.'}</h1>

        <Link className="back-link" to="/store">
          Back to store
        </Link>

      </main>

    )
  }

  const sortedOffers = [...product.offers].sort((a, b) => {

    const aAvailable = a.available_stock > 0
    const bAvailable = b.available_stock > 0

    if (aAvailable !== bAvailable) {
      return aAvailable ? -1 : 1
    }

    return Number(a.price) - Number(b.price)

  })

  const bestOffer = sortedOffers.find(
    offer => offer.available_stock > 0
  )

  function canAddOffer(offer: Offer) {

    const existing = items.find(
      item => item.offerId === offer.id
    )

    const quantity = existing?.quantity || 0

    return quantity < Math.min(
      offer.available_stock,
      10
    )
  }

  function handleAddToCart(offer: Offer) {

    if (!product || !canAddOffer(offer)) {
      return
    }

    addToCart({
      offerId: offer.id,
      productId: product.id,
      name: product.name,
      image: product.image_url,
      platform: product.platform,
      region: product.region,
      seller: offer.seller.name,
      price: offer.price,
      quantity: 1,
      stock: offer.available_stock
    })

    navigate('/cart')
  }

  function buttonText(offer: Offer) {

    if (offer.available_stock === 0) {
      return 'Out of stock'
    }

    if (!canAddOffer(offer)) {
      return 'Limit reached'
    }

    return 'Add to cart'
  }

  return (

    <main className="container">

      <Link className="back-link" to="/store">
        ← Back to store
      </Link>

      <section className="product-details">

        <img
          className="details-image"
          src={product.image_url}
          alt={product.name}
        />

        <div className="details-info">

          <h1>{product.name}</h1>

          <div className="details-tags">

            <span>{product.platform}</span>
            <span>{product.region}</span>
            <span>Digital key</span>

          </div>

          <p className="details-description">
            {product.description}
          </p>

          <div className="activation-info">

            <h3>Activation information</h3>

            <p>Platform: {product.platform}</p>
            <p>Region: {product.region}</p>
            <p>Product type: Digital game key</p>

          </div>

        </div>

        <div className="purchase-panel">

          {bestOffer ? (

            <>

              <span className="region">
                Best available offer
              </span>

              <p>Sold by {bestOffer.seller.name}</p>

              <span className="stock-status in-stock">

                {bestOffer.available_stock} keys available

              </span>

              <div className="best-price">
                €{bestOffer.price}
              </div>

              <button
                className="buy-button"
                disabled={!canAddOffer(bestOffer)}
                onClick={() => handleAddToCart(bestOffer)}
              >

                {buttonText(bestOffer)}

              </button>

              <p className="purchase-note">
                Instant digital delivery
              </p>

            </>

          ) : (

            <>

              <h2>Currently unavailable</h2>

              <p className="stock-status out-of-stock">
                All seller offers are sold out.
              </p>

              <Link
                className="back-link"
                to="/store"
              >
                Browse other games
              </Link>

            </>

          )}

        </div>

      </section>

      <section className="seller-section">

        <h2>Compare {sortedOffers.length} seller offers</h2>

        {sortedOffers.map(offer => (

          <article
            className={
              `seller-offer ${
                offer.available_stock === 0
                  ? 'sold-out-offer'
                  : ''
              }`
            }
            key={offer.id}
          >

            <div className="seller-info">

              <h3>{offer.seller.name}</h3>

              <span className="seller-rating">

                ★ {Number(offer.seller.rating).toFixed(2)} / 5

              </span>

              {bestOffer?.id === offer.id && (

                <span className="best-offer-label">
                  Best price
                </span>

              )}

              <div className="seller-stock">

                {offer.available_stock > 0 ? (

                  <span className="stock-status in-stock">

                    {offer.available_stock} keys available

                  </span>

                ) : (

                  <span className="stock-status out-of-stock">
                    Out of stock
                  </span>

                )}

              </div>

            </div>

            <div className="seller-price">
              €{offer.price}
            </div>

            <button
              className="buy-button"
              disabled={!canAddOffer(offer)}
              onClick={() => handleAddToCart(offer)}
            >

              {buttonText(offer)}

            </button>

          </article>

        ))}

      </section>

    </main>

  )
}

export default ProductDetails