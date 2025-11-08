import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import '../styles/header.css'

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const menuRef = useRef(null)
  const searchRef = useRef(null)

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch unread notification count (for volunteers and organizers)
  useEffect(() => {
    if (user?.role === 'Volunteer' || user?.role === 'Organizer') {
      fetchUnreadCount()
      // Refresh count every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  async function fetchUnreadCount() {
    try {
      const response = await api.get('/notifications/unread-count')
      setUnreadCount(response.count || 0)
    } catch (error) {
      console.error('Error fetching unread count:', error)
    }
  }

  // Search events function
  const handleSearch = async (query) => {
    setSearchQuery(query)
    
    if (!query.trim()) {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    setSearchLoading(true)
    setShowSearchResults(true)

    try {
      const response = await api.listEvents()
      const allEvents = response.events || []
      
      // Filter events based on search query
      const filtered = allEvents.filter(event => {
        const searchLower = query.toLowerCase()
        return (
          event.title?.toLowerCase().includes(searchLower) ||
          event.description?.toLowerCase().includes(searchLower) ||
          event.location?.toLowerCase().includes(searchLower) ||
          event.category?.toLowerCase().includes(searchLower) ||
          event.eventType?.toLowerCase().includes(searchLower)
        )
      })
      
      setSearchResults(filtered.slice(0, 5)) // Show top 5 results
    } catch (error) {
      console.error('Error searching events:', error)
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  const handleEventClick = (eventId) => {
    navigate(`/events/${eventId}`)
    setShowSearchResults(false)
    setSearchQuery('')
  }

  function handleNotificationClick() {
    navigate('/notifications')
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-button" onClick={onMenuClick} aria-label="Menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
          </svg>
        </button>
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#10b981"/>
            <path d="M16 8L8 24h16L16 8z" fill="white" opacity="0.9"/>
          </svg>
          <span className="logo-text">CVMP</span>
        </div>
      </div>

      <div className="header-center">
        <div className="search-container" ref={searchRef}>
          <input 
            type="text" 
            placeholder="Search events, volunteers..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => searchQuery && setShowSearchResults(true)}
          />
          <button className="search-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
          </button>

          {/* Search Results Dropdown */}
          {showSearchResults && (
            <div className="search-results-dropdown">
              {searchLoading ? (
                <div className="search-result-item loading">
                  <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                    🔍 Searching events...
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                <>
                  <div className="search-results-header">
                    Found {searchResults.length} event{searchResults.length > 1 ? 's' : ''}
                  </div>
                  {searchResults.map(event => (
                    <div 
                      key={event._id} 
                      className="search-result-item"
                      onClick={() => handleEventClick(event._id)}
                    >
                      <div className="search-result-content">
                        <div className="search-result-title">{event.title}</div>
                        <div className="search-result-meta">
                          <span className="search-result-badge">
                            {event.eventType === 'Skilled Event' ? '🎯' : '🎉'} {event.eventType || 'Regular Event'}
                          </span>
                          <span className="search-result-location">📍 {event.location}</span>
                        </div>
                        <div className="search-result-date">
                          📅 {new Date(event.dateStart).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="search-results-footer">
                    <button 
                      className="view-all-results"
                      onClick={() => {
                        navigate('/events')
                        setShowSearchResults(false)
                        setSearchQuery('')
                      }}
                    >
                      View all events →
                    </button>
                  </div>
                </>
              ) : searchQuery ? (
                <div className="search-result-item no-results">
                  <div style={{ textAlign: 'center', padding: '30px 20px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
                    <div style={{ fontWeight: '600', color: '#374151', marginBottom: '4px' }}>
                      No events found
                    </div>
                    <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                      Try searching with different keywords
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div className="header-right">
        {(user?.role === 'Volunteer' || user?.role === 'Organizer') && (
          <button 
            className="icon-button" 
            aria-label="Notifications"
            onClick={handleNotificationClick}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/>
            </svg>
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>
        )}

        <div className="profile-menu" ref={menuRef}>
          <button 
            className="profile-button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <img 
              src={user?.profilePhoto} 
              alt={user?.name}
              className="profile-avatar"
            />
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <img 
                  src={user?.profilePhoto} 
                  alt={user?.name}
                  className="profile-dropdown-avatar"
                />
                <div>
                  <div className="profile-dropdown-name">{user?.name}</div>
                  <div className="profile-dropdown-email">{user?.email}</div>
                  <div className="profile-dropdown-role">
                    <span className={`role-badge role-${user?.role?.toLowerCase()}`}>
                      {user?.role}
                    </span>
                  </div>
                </div>
              </div>

              <div className="profile-dropdown-divider"></div>

              <button 
                className="profile-dropdown-item"
                onClick={() => {
                  navigate('/profile')
                  setShowProfileMenu(false)
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
                <span>Your Profile</span>
              </button>

              <button 
                className="profile-dropdown-item"
                onClick={() => {
                  navigate('/settings')
                  setShowProfileMenu(false)
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                </svg>
                <span>Settings</span>
              </button>

              <div className="profile-dropdown-divider"></div>

              <button className="profile-dropdown-item" onClick={logout}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                </svg>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
