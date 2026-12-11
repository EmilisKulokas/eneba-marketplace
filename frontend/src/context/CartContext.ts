import { createContext, useContext } from 'react'

export interface CartItem {
  offerId: number
  productId: number
  name: string
  image: string
  platform: string
  region: string
  seller: string
  price: string
  quantity: number
  stock?: number
}

interface CartContextType {
  items: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (offerId: number) => void
  updateQuantity: (
    offerId: number,
    quantity: number
  ) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

export const CartContext =
  createContext<CartContextType | null>(null)

export function useCart() {

  const context = useContext(CartContext)

  if (!context) {
    throw new Error(
      'useCart must be used inside CartProvider'
    )
  }

  return context
}