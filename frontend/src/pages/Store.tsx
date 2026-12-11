import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import ProductCard from '../components/ProductCard'
import type { Product } from '../components/ProductCard'

function Store() {

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('search') || ''
  const platform = searchParams.get('platform') || ''
  const region = searchParams.get('region') || ''
  const maxPrice = searchParams.get('max_price') || ''
  const sort = searchParams.get('sort') || ''

  function updateFilter(key: string, value: string) {

    const params = new URLSearchParams(searchParams)

    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    setSearchParams(params, {
      replace: true
    })
  }

  useEffect(() => {

    const controller = new AbortController()

    const timer = setTimeout(async () => {

      setLoading(true)
      setError('')

      const params = new URLSearchParams()

      if (search) params.set('search', search)
      if (platform) params.set('platform', platform)
      if (region) params.set('region', region)
      if (maxPrice) params.set('max_price', maxPrice)
      if (sort) params.set('sort', sort)

      try {

        const response = await fetch(
          `/api/products?${params.toString()}`,
          {
            signal: controller.signal,
            headers: {
              Accept: 'application/json'
            }
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load products.')
        }

        const data = await response.json()

        if (!controller.signal.aborted) {
          setProducts(data)
        }

      } catch {

        if (!controller.signal.aborted) {
          setError('Could not load products.')
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }

    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }

  }, [search, platform, region, maxPrice, sort])

  return (

    <main className="container">

      <div className="store-layout">

        <aside className="filters">

          <h2>Filters</h2>

          <div className="filter-group">

            <label htmlFor="platform">Platform</label>

            <select
              id="platform"
              value={platform}
              onChange={event =>
                updateFilter('platform', event.target.value)
              }
            >

              <option value="">All platforms</option>
              <option value="PC">PC</option>
              <option value="Steam">Steam</option>
              <option value="Rockstar">Rockstar</option>

            </select>

          </div>

          <div className="filter-group">

            <label htmlFor="region">Region</label>

            <select
              id="region"
              value={region}
              onChange={event =>
                updateFilter('region', event.target.value)
              }
            >

              <option value="">All regions</option>
              <option value="Global">Global</option>
              <option value="Europe">Europe</option>

            </select>

          </div>

          <div className="filter-group">

            <label htmlFor="max-price">
              Maximum price (€)
            </label>

            <input
              id="max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="No limit"
              value={maxPrice}
              onChange={event =>
                updateFilter('max_price', event.target.value)
              }
            />

          </div>

          <button
            className="reset-button"
            onClick={() => setSearchParams({})}
          >

            Reset filters

          </button>

        </aside>

        <section className="store-content">

          <div className="store-heading">

            <h1>

              {search
                ? 'Search results'
                : platform
                  ? `${platform} games`
                  : 'All games'}

            </h1>

            <select
              className="sort-select"
              aria-label="Sort products"
              value={sort}
              onChange={event =>
                updateFilter('sort', event.target.value)
              }
            >

              <option value="">Default sorting</option>

              <option value="price_asc">
                Price: Low to high
              </option>

              <option value="price_desc">
                Price: High to low
              </option>

              <option value="name_asc">
                Name: A-Z
              </option>

            </select>

          </div>

          {!loading && !error && (

            <p className="product-count">
              {products.length} products found
            </p>

          )}

          {loading && <p>Loading products...</p>}

          {error && <p role="alert">{error}</p>}

          {!loading && !error && (

            <div className="products">

              {products.map(product => (

                <ProductCard
                  key={product.id}
                  product={product}
                />

              ))}

            </div>

          )}

          {!loading && !error && products.length === 0 && (

            <p className="empty-message">

              No products found.
              Try changing your filters.

            </p>

          )}

        </section>

      </div>

    </main>

  )
}

export default Store