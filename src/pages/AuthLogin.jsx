import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VignanLogo from '../assets/vignanlogo.png'
import { useAuth } from '../context/AuthContext'

export default function AuthLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [emailOrUsername, setEmailOrUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      setErrorMsg('')
      setLoading(true)
      const result = await login(emailOrUsername, password)
      
      if (result.success) {
        // Redirect to dashboard
        navigate('/dashboard')
      } else {
        setErrorMsg(result.error || 'Login failed. Please check your credentials.')
      }
    } catch (err) {
      console.error('Login error', err)
      setErrorMsg('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-root">
      <div className="auth-card-outer container">
        <div className="auth-card-split card">
          <div className="auth-left">
            <img src={VignanLogo} alt="Vignan University logo" className="vignan-large" />
            <h2 className="vignan-title">VIGNAN'S</h2>
            <p className="vignan-sub">FOUNDATION FOR SCIENCE, RESEARCH AND TECHNOLOGY</p>
          </div>

          <div className="auth-right">
            <Link to="/" className="btn ghost back">← Back</Link>
            <h2 className="login-title">LOGIN</h2>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <input type="text" placeholder="Email or Username" value={emailOrUsername} onChange={(e) => setEmailOrUsername(e.target.value)} required />
              </div>

              <div className="field">
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <div className="actions">
                <button className="btn primary large" type="submit" disabled={loading}>
                  {loading ? '⏳ Logging in...' : 'LOGIN'}
                </button>
              </div>

              {errorMsg && <p className="error-text">{errorMsg}</p>}

              <p className="muted" style={{marginTop: '12px'}}>
                Don't have an account? <Link to="/signup" className="link">Sign up</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
