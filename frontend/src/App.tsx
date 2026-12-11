import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Store from './pages/Store'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Auth from './pages/Auth'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import OrderDetails from './pages/OrderDetails'

import CartProvider from './context/CartProvider'
import AuthProvider from './context/AuthProvider'

import './App.css'
import './Polish.css'

function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <CartProvider>

          <Header />

          <Routes>

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/store"
              element={<Store />}
            />

            <Route
              path="/product/:id"
              element={<ProductDetails />}
            />

            <Route
              path="/cart"
              element={<Cart />}
            />

            <Route
              path="/login"
              element={<Auth key="login" mode="login" />}
            />

            <Route
              path="/register"
              element={<Auth key="register" mode="register" />}
            />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute>
                  <OrderDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </CartProvider>

      </AuthProvider>

    </BrowserRouter>

  )
}

export default App