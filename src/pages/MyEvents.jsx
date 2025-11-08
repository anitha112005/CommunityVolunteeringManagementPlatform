import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'

export default function MyEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, upcoming, past
  const navigate = useNavigate()

  useEffect(() => {
    fetchMyEvents()
  }, [])

  const fetchMyEvents = async () => {
    try {
      setLoading(true)
      const response = await api.get('/events/my-events')
      setEvents(response.events || [])
    } catch (error) {
      console.error('Error fetching my events:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.dateStart)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (filter === 'upcoming') {
      return eventDate >= today
    } else if (filter === 'past') {
      return eventDate < today
    }
    return true // all
  })

  const getCategoryColor = (category) => {
    const colors = {
      'Community Service': '#10b981',
      'Environmental': '#22c55e',
      'Education': '#3b82f6',
      'Healthcare': '#ef4444',
      'Animal Welfare': '#f59e0b',
      'Disaster Relief': '#8b5cf6',
      'Clean-up': '#14b8a6'
    }
    return colors[category] || '#6b7280'
  }

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#6b7280' }}>Loading your events...</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
            My Events
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            Manage and track your organized events
          </p>
        </div>
        <Link
          to="/create-event"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 6px rgba(102, 126, 234, 0.25)'
          }}
        >
          <span style={{ fontSize: '20px' }}>➕</span>
          Create New Event
        </Link>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea' }}>
            {events.length}
          </div>
          <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
            Total Events
          </div>
        </div>
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>
            {events.filter(e => new Date(e.dateStart) >= new Date()).length}
          </div>
          <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
            Upcoming Events
          </div>
        </div>
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#f59e0b' }}>
            {events.reduce((sum, e) => sum + (e.registeredCount || 0), 0)}
          </div>
          <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
            Total Registrations
          </div>
        </div>
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#6b7280' }}>
            {events.filter(e => new Date(e.dateStart) < new Date()).length}
          </div>
          <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
            Past Events
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        {['all', 'upcoming', 'past'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '8px 20px',
              borderRadius: '20px',
              border: filter === f ? 'none' : '1px solid #e5e7eb',
              background: filter === f ? '#667eea' : 'white',
              color: filter === f ? 'white' : '#6b7280',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '14px',
              textTransform: 'capitalize'
            }}
          >
            {f === 'all' ? 'All Events' : f}
          </button>
        ))}
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '60px 20px',
          borderRadius: '12px',
          textAlign: 'center',
          border: '2px dashed #e5e7eb'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📋</div>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
            No events found
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            {filter === 'all' 
              ? "You haven't created any events yet. Start by creating your first event!"
              : `No ${filter} events found.`}
          </p>
          {filter === 'all' && (
            <Link
              to="/create-event"
              style={{
                background: '#667eea',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                textDecoration: 'none',
                display: 'inline-block',
                fontWeight: '600'
              }}
            >
              Create Your First Event
            </Link>
          )}
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '20px'
        }}>
          {filteredEvents.map(event => (
            <div
              key={event._id}
              style={{
                background: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                position: 'relative'
              }}
              onClick={() => navigate(`/events/${event._id}`)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              {/* Status Badge */}
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: new Date(event.dateStart) >= new Date() ? '#10b981' : '#6b7280',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600',
                zIndex: 1
              }}>
                {new Date(event.dateStart) >= new Date() ? '📅 Upcoming' : '✅ Past'}
              </div>

              <div style={{ padding: '20px' }}>
                {/* Event Type and Category Badges */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  {/* Event Type Badge */}
                  <div style={{
                    display: 'inline-block',
                    background: event.eventType === 'Skilled Event'
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : '#10b981',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '700'
                  }}>
                    {event.eventType === 'Skilled Event' ? '🎯' : '🎉'} {event.eventType || 'Regular Event'}
                  </div>
                  
                  {/* Category Badge */}
                  <div style={{
                    display: 'inline-block',
                    background: getCategoryColor(event.category),
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '700'
                  }}>
                    {event.category}
                  </div>
                </div>

                {/* Title */}
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '8px',
                  color: '#111827',
                  lineHeight: '1.4'
                }}>
                  {event.title}
                </h3>

                {/* Description */}
                <p style={{
                  color: '#6b7280',
                  fontSize: '14px',
                  marginBottom: '16px',
                  lineHeight: '1.5',
                  display: '-webkit-box',
                  WebkitLineClamp: '2',
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {event.description}
                </p>

                {/* Date & Location */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#6b7280',
                    fontSize: '14px',
                    marginBottom: '8px'
                  }}>
                    <span>📅</span>
                    <span>{formatDate(event.dateStart)}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#6b7280',
                    fontSize: '14px'
                  }}>
                    <span>📍</span>
                    <span>{event.location}</span>
                  </div>
                </div>

                {/* Registration Stats */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '16px',
                  borderTop: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>👥</span>
                    <span style={{ fontSize: '14px', color: '#6b7280' }}>
                      <strong style={{ color: '#111827' }}>
                        {event.registeredCount || 0}
                      </strong>
                      /{event.capacity} registered
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/events/${event._id}/qr-codes`)
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      📱 QR Codes
                    </div>
                    <div style={{
                      background: '#f3f4f6',
                      color: '#374151',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      View Details →
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}