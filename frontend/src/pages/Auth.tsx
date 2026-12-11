import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../Auth.css'

function Auth({ mode }: { mode: 'login' | 'register' }) {

  const isRegister = mode === 'register'

  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const returnToCart = searchParams.get('next') === 'cart'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')

    if (isRegister && password !== confirmation) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      if (isRegister) {
        await register(name, email, password, confirmation)
      } else {
        await login(email, password)
      }

      navigate(returnToCart ? '/cart' : '/store', {
        replace: true
      })

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">

      <section className="auth-card">

        <h1>
          {isRegister ? 'Create your account' : 'Welcome back!'}
        </h1>

        <p className="auth-description">
          {isRegister
            ? 'Join our gaming marketplace.'
            : 'Sign in to your account.'}
        </p>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="name">Name</label>

              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={event => setName(event.target.value)}
                maxLength={100}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              maxLength={255}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              autoComplete={
                isRegister ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={event => setPassword(event.target.value)}
              minLength={isRegister ? 8 : undefined}
              maxLength={72}
              required
            />
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="confirmation">
                Confirm password
              </label>

              <input
                id="confirmation"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={event =>
                  setConfirmation(event.target.value)
                }
                required
              />
            </div>
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="buy-button auth-submit"
            disabled={submitting}
            type="submit"
          >
            {submitting
              ? 'Please wait...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>

        </form>

        <div className="auth-switch">

          <p>
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}
          </p>

          <Link
            to={
              (isRegister ? '/login' : '/register') +
              (returnToCart ? '?next=cart' : '')
            }
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>

        </div>

      </section>

    </main>
  )
}

export default Auth