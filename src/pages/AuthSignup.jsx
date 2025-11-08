import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VignanLogo from '../assets/vignanlogo.png'
import { useAuth } from '../context/AuthContext'

export default function AuthSignup() {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userRole, setUserRole] = useState('Volunteer')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [regNumberError, setRegNumberError] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Validate registration number format
  function validateRegistrationNumber(value) {
    const cleaned = value.trim().toUpperCase()
    
    if (!cleaned) {
      setRegNumberError('Registration number is required for volunteers')
      return false
    }

    if (cleaned.length !== 10) {
      setRegNumberError('Must be exactly 10 characters')
      return false
    }

    const numbers = (cleaned.match(/\d/g) || []).length
    const letters = (cleaned.match(/[A-Z]/g) || []).length

    if (numbers < 3) {
      setRegNumberError('Must contain at least 3 numbers')
      return false
    }

    if (letters < 2) {
      setRegNumberError('Must contain at least 2 letters')
      return false
    }

    if (!/^[A-Z0-9]+$/.test(cleaned)) {
      setRegNumberError('Only letters and numbers allowed')
      return false
    }

    setRegNumberError('')
    return true
  }

  function handleRegistrationNumberChange(e) {
    const value = e.target.value.toUpperCase()
    setRegistrationNumber(value)
    
    if (value.length >= 10) {
      validateRegistrationNumber(value)
    } else {
      setRegNumberError('')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    
    // Validate registration number for volunteers
    if (userRole === 'Volunteer' || userRole === 'Organizer') {
      if (!validateRegistrationNumber(registrationNumber)) {
        setLoading(false)
        setErrorMsg('Please enter a valid registration number')
        return
      }
    }
    
    try {
      const signupData = { 
        name, 
        email, 
        password, 
        role: userRole
      }

      // Add registration number for volunteers and organizers
      if (userRole === 'Volunteer' || userRole === 'Organizer') {
        signupData.registrationNumber = registrationNumber.trim().toUpperCase()
      }

      const result = await signup(signupData)
      
      if (result.success) {
        // Redirect to dashboard
        navigate('/dashboard')
      } else {
        setErrorMsg(result.error || 'Signup failed. Please check your information.')
      }
    } catch (err) {
      console.error('Signup error', err)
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
            <h2 className="login-title">Create an account</h2>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="field">
                <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="field">
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <div className="field">
                <label style={{display:'block',marginBottom:6,fontWeight:700}}>Account type</label>
                <div className="role-chips">
                  <label className={"chip " + (userRole === 'Volunteer' ? 'active' : '')}>
                    <input type="radio" name="userRole" value="Volunteer" checked={userRole === 'Volunteer'} onChange={() => setUserRole('Volunteer')} />
                    Volunteer
                  </label>
                  <label className={"chip " + (userRole === 'Organizer' ? 'active' : '')}>
                    <input type="radio" name="userRole" value="Organizer" checked={userRole === 'Organizer'} onChange={() => setUserRole('Organizer')} />
                    Organizer
                  </label>
                  <label className={"chip " + (userRole === 'NGO' ? 'active' : '')}>
                    <input type="radio" name="userRole" value="NGO" checked={userRole === 'NGO'} onChange={() => setUserRole('NGO')} />
                    NGO
                  </label>
                </div>
              </div>

              {/* Registration Number Field - For Volunteers and Organizers */}
              {(userRole === 'Volunteer' || userRole === 'Organizer') && (
                <div className="field">
                  <label style={{display:'block',marginBottom:6,fontWeight:700}}>
                    Registration Number <span style={{color:'#e74c3c'}}>*</span>
                  </label>
                  <input 
                    placeholder="e.g., 231FA04534" 
                    value={registrationNumber} 
                    onChange={handleRegistrationNumberChange}
                    maxLength={10}
                    style={{
                      textTransform: 'uppercase',
                      border: regNumberError ? '2px solid #e74c3c' : undefined
                    }}
                    required 
                  />
                  {regNumberError && (
                    <p style={{
                      color: '#e74c3c',
                      fontSize: '13px',
                      marginTop: '6px',
                      marginBottom: '0'
                    }}>
                      {regNumberError}
                    </p>
                  )}
                  <p style={{
                    color: '#6b7280',
                    fontSize: '12px',
                    marginTop: '6px',
                    marginBottom: '0'
                  }}>
                    Format: 10 characters with at least 3 numbers and 2 letters
                  </p>
                </div>
              )}

              <div className="actions">
                <button className="btn primary large" type="submit" disabled={loading}>
                  {loading ? '⏳ Creating account...' : 'Sign up'}
                </button>
              </div>

              {errorMsg && <p className="error-text">{errorMsg}</p>}

              <p className="muted" style={{marginTop:12}}>
                Already have an account? <Link to="/login" className="link">Login</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
