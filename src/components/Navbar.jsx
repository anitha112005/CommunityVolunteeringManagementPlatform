import React from 'react'
import VignanLogo from '../assets/vignanlogo.png'

export default function Navbar({
  onNavigate = () => {},
  active = 'landing',
  landingSection = 'about',
  isAuthenticated = false,
  onLogout = () => {}
}) {
  return (
    <header className="site-nav">
      <div className="nav-inner container">
        <div className="brand-row">
          <img src={VignanLogo} alt="Vignan University logo" className="nav-logo" onClick={() => onNavigate('landing')} />
          <div className="brand-text" onClick={() => onNavigate('landing')}>
            <div className="brand-title">Vignan University · CVMP</div>
          </div>
        </div>

        {/* Public navigation for landing/auth views */}
        {!isAuthenticated ? (
          <nav className="nav-links">
            <button
              className={`nav-link ${landingSection === 'about' ? 'landing-active' : ''}`}
              onClick={() => onNavigate('about')}
            >
              About
            </button>
            <button
              className={`nav-link ${landingSection === 'impact' ? 'landing-active' : ''}`}
              onClick={() => onNavigate('impact')}
            >
              Impact
            </button>
            <button
              className={`nav-link ${landingSection === 'events' ? 'landing-active' : ''}`}
              onClick={() => onNavigate('events')}
            >
              Events
            </button>
            <button
              className={`nav-link ${landingSection === 'contact' ? 'landing-active' : ''}`}
              onClick={() => onNavigate('contact')}
            >
              Contact
            </button>
            <button className="btn ghost small" onClick={() => onNavigate('login')}>Login</button>
            <button className="btn primary small" onClick={() => onNavigate('signup')}>Sign Up</button>
          </nav>
        ) : (
          <nav className="nav-links">
            <button className={`nav-link ${active === 'home' ? 'active' : ''}`} onClick={() => onNavigate('home')}>Home</button>
            <button className={`nav-link ${active === 'dashboard' ? 'active' : ''}`} onClick={() => onNavigate('dashboard')}>Dashboard</button>
            <button className="btn ghost small" onClick={onLogout}>Log Out</button>
          </nav>
        )}
      </div>
    </header>
  )
}
