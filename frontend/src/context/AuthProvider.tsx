import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { User } from './AuthContext'

function AuthProvider({ children }: { children: ReactNode }) {

  const [user, setUser] = useState<User | null>(null)

  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem('marketplace-token')
  )

  const [loading, setLoading] = useState(
    () => Boolean(sessionStorage.getItem('marketplace-token'))
  )

  useEffect(() => {

    const controller = new AbortController()

    if (!token) {
      return
    }

    fetch('/api/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: controller.signal
    })

      .then(async response => {

        if (!response.ok) {
          throw new Error('Could not verify session')
        }

        return response.json()

      })

      .then(data => {

        if (!controller.signal.aborted) {
          setUser(data)
        }

      })

      .catch(() => {

        if (!controller.signal.aborted) {

          sessionStorage.removeItem('marketplace-token')

          setToken(null)
          setUser(null)

        }

      })

      .finally(() => {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      })

    return () => controller.abort()

  }, [token])

  async function authenticate(
    endpoint: string,
    body: Record<string, string>
  ) {

    const response = await fetch(`/api/${endpoint}`, {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },

      body: JSON.stringify(body)

    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || 'Authentication failed.'
      )
    }

    sessionStorage.setItem(
      'marketplace-token',
      data.token
    )

    setUser(data.user)
    setToken(data.token)
    setLoading(false)
  }

  async function login(
    email: string,
    password: string
  ) {

    await authenticate('login', {
      email,
      password
    })

  }

  async function register(
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) {

    await authenticate('register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation
    })

  }

  async function logout() {

    if (token) {

      const response = await fetch('/api/logout', {

        method: 'POST',

        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }

      })

      if (!response.ok && response.status !== 401) {
        throw new Error(
          'Could not log out. Please try again.'
        )
      }

    }

    sessionStorage.removeItem('marketplace-token')

    setToken(null)
    setUser(null)
    setLoading(false)
  }

  return (

    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout
      }}
    >

      {children}

    </AuthContext.Provider>

  )
}

export default AuthProvider