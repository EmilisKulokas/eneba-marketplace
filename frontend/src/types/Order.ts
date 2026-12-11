export interface OrderItem {
  id: number
  price: string

  offer: {
    id: number

    product: {
      id: number
      name: string
      image_url: string
      platform: string
      region: string
    }

    seller: {
      id: number
      name: string
    }
  }

  digital_key: {
    id: number
    code: string
  }
}

export interface Order {
  id: number
  user_id: number
  total: string
  status: string
  created_at: string
  items: OrderItem[]
}