import { Link } from 'react-router-dom'

export interface Product {
  id: number
  name: string
  description: string
  platform: string
  region: string
  image_url: string
  offers_min_price: string | null
}

function ProductCard({ product }: { product: Product }) {

  return (

    <Link
      className="product-card"
      to={`/product/${product.id}`}
    >

      <img
        src={product.image_url}
        alt={product.name}
        className="product-image"
        loading="lazy"
      />

      <div className="product-info">

        <span className="platform">
          {product.platform}
        </span>

        <h2>{product.name}</h2>

        <span className="region">
          {product.region}
        </span>

        <div className="price-container">

          <span className="price-label">From</span>

          <div className="price">

            {product.offers_min_price !== null
              ? `€${Number(product.offers_min_price).toFixed(2)}`
              : 'Unavailable'}

          </div>

        </div>

      </div>

    </Link>

  )
}

export default ProductCard