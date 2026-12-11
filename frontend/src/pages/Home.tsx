import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import ProductCard from '../components/ProductCard'
import type { Product } from '../components/ProductCard'

import '../Home.css'

interface HomeSection {
  id: string
  title: string
  description: string
  products: Product[]
}

function Home() {

  const [sections, setSections] = useState<HomeSection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const controller = new AbortController()

    fetch('/api/homepage', {
      headers: {
        Accept: 'application/json'
      },
      signal: controller.signal
    })

      .then(response => {

        if (!response.ok) {
          throw new Error('Could not load homepage.')
        }

        return response.json()

      })

      .then(data => {

        if (!controller.signal.aborted) {
          setSections(data.sections)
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

  }, [])

  const featuredProduct = sections
    .find(section => section.id === 'recently-added')
    ?.products[0]

  return (

    <main className="container homepage">

      <section className="home-hero">

        <div className="hero-content">

          <span className="hero-label">
            DISCOVER YOUR NEXT ADVENTURE
          </span>

          <h1>Play more. Spend less.</h1>

          <p>
            Discover great games, compare trusted
            seller offers and find your next adventure.
          </p>

          <Link className="hero-button" to="/store">
            Explore games →
          </Link>

        </div>

        {featuredProduct && (

          <Link
            className="hero-featured"
            to={`/product/${featuredProduct.id}`}
          >

            <img
              src={featuredProduct.image_url}
              alt={featuredProduct.name}
            />

            <div className="hero-featured-info">

              <span>Featured game</span>

              <h2>{featuredProduct.name}</h2>

              {featuredProduct.offers_min_price !== null && (

                <strong>
                  From €{
                    Number(
                      featuredProduct.offers_min_price
                    ).toFixed(2)
                  }
                </strong>

              )}

            </div>

          </Link>

        )}

      </section>

      <section className="home-benefits">

        <div>
          <strong>Instant delivery</strong>
          <span>Digital keys after purchase</span>
        </div>

        <div>
          <strong>Multiple sellers</strong>
          <span>Compare prices easily</span>
        </div>

        <div>
          <strong>Secure accounts</strong>
          <span>Access your personal orders</span>
        </div>

      </section>

      {loading && <p>Loading marketplace...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && sections.map(section => (

        <section
          className="home-section"
          key={section.id}
        >

          <div className="home-section-heading">

            <div>

              <h2>{section.title}</h2>

              <p>{section.description}</p>

            </div>

            <Link
              className="view-all-link"
              to={
                section.id === 'best-deals'
                  ? '/store'
                  : '/store'
              }
            >
              View all →
            </Link>

          </div>

          {section.products.length > 0 ? (

            <div className="home-products">

              {section.products.map(product => (

                <ProductCard
                  key={product.id}
                  product={product}
                />

              ))}

            </div>

          ) : (

            <p className="empty-message">
              No products available in this section.
            </p>

          )}

        </section>

      ))}

      <footer className="home-footer">

        <strong>eneba marketplace demo</strong>

        <p>
          Internship assignment project.
          All purchases and digital keys are simulated.
        </p>

        <p>
          Not affiliated with the official Eneba marketplace.
        </p>

      </footer>

    </main>

  )
}

export default Home