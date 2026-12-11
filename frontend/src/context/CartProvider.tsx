import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'

import { CartContext } from './CartContext'
import type { CartItem } from './CartContext'

function loadCart(): CartItem[] {

  try {

    const savedCart =
      localStorage.getItem('marketplace-cart')

    const parsed =
      savedCart ? JSON.parse(savedCart) : []

    return Array.isArray(parsed) ? parsed : []

  } catch {

    return []

  }
}

function CartProvider(
  { children }: { children: ReactNode }
) {

  const [items, setItems] =
    useState<CartItem[]>(loadCart)

  useEffect(() => {

    localStorage.setItem(
      'marketplace-cart',
      JSON.stringify(items)
    )

  }, [items])

  function addToCart(item: CartItem) {

    setItems(currentItems => {

      const maxQuantity = Math.min(
        item.stock ?? 10,
        10
      )

      if (maxQuantity < 1) {
        return currentItems
      }

      const existing = currentItems.find(
        current => current.offerId === item.offerId
      )

      if (existing) {

        return currentItems.map(current =>

          current.offerId === item.offerId

            ? {
                ...current,
                price: item.price,
                stock: item.stock,
                quantity: Math.min(
                  current.quantity + 1,
                  maxQuantity
                )
              }

            : current

        )
      }

      return [
        ...currentItems,
        {
          ...item,
          quantity: Math.min(
            item.quantity,
            maxQuantity
          )
        }
      ]

    })
  }

  function removeFromCart(offerId: number) {

    setItems(currentItems =>

      currentItems.filter(
        item => item.offerId !== offerId
      )

    )
  }

  function updateQuantity(
    offerId: number,
    quantity: number
  ) {

    if (!Number.isInteger(quantity) || quantity < 1) {
      return
    }

    setItems(currentItems =>

      currentItems.map(item => {

        if (item.offerId !== offerId) {
          return item
        }

        const maxQuantity = Math.min(
          item.stock ?? 10,
          10
        )

        if (quantity > maxQuantity) {
          return item
        }

        return {
          ...item,
          quantity
        }

      })

    )
  }

  function clearCart() {
    setItems([])
  }

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const totalPrice = items.reduce(

    (total, item) =>
      total +
      Math.round(Number(item.price) * 100) *
      item.quantity,

    0

  ) / 100

  return (

    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice
      }}
    >

      {children}

    </CartContext.Provider>

  )
}

export default CartProvider