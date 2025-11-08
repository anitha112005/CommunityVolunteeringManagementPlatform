import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [registrationStatus, setRegistrationStatus] = useState(null)
  const [registering, setRegistering] = useState(false)

  useEffect(() => {
    fetchEventDetails()
    if (user?.role === 'Volunteer') {
      checkRegistrationStatus()
    }
  }, [id])

  const fetchEventDetails = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/events/${id}`)
      setEvent(response.event)
    } catch (error) {
      console.error('Error fetching event:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkRegistrationStatus = async () => {
    try {
      const response = await api.getMyRegistrations()
      const registration = response.registrations?.find(r => r.event?._id === id || r.event === id)
      setRegistrationStatus(registration?.status || null)
    } catch (error) {
      console.error('Error checking registration:', error)
    }
  }

  const handleRegister = async () => {
    try {
      setRegistering(true)
      await api.registerForEvent(id)
      alert('Successfully registered for the event!')
      setRegistrationStatus('pending')
    } catch (error) {
      console.error('Error registering:', error)
      alert(error.error || 'Failed to register for event')
    } finally {
      setRegistering(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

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
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#6b7280' }}>Loading event details...</p>
      </div>
    )
  }

  if (!event) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <h2 style={{ marginBottom: '8px' }}>Event Not Found</h2>
        <p style={{ color: '#6b7280', marginBottom: '24px' }}>
          The event you're looking for doesn't exist or has been removed.
        </p>
        <button
          onClick={() => navigate('/events')}
          style={{
            background: '#667eea',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Browse Events
        </button>
      </div>
    )
  }

  const canRegister = user?.role === 'Volunteer' && !registrationStatus && event.registeredCount < event.capacity
  const isEventPast = new Date(event.dateStart) < new Date()

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          background: 'transparent',
          border: '1px solid #e5e7eb',
          padding: '8px 16px',
          borderRadius: '8px',
          marginBottom: '24px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#6b7280',
          fontWeight: '500'
        }}
      >
        ← Back
      </button>

      {/* Event Header */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '32px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '24px'
      }}>
        {/* Event Type and Category Badges */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {/* Event Type Badge */}
          <div style={{
            display: 'inline-block',
            background: event.eventType === 'Skilled Event'
              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              : '#10b981',
            color: 'white',
            padding: '8px 20px',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '700',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}>
            {event.eventType === 'Skilled Event' ? '🎯' : '🎉'} {event.eventType || 'Regular Event'}
          </div>
          
          {/* Category Badge */}
          <div style={{
            display: 'inline-block',
            background: getCategoryColor(event.category),
            color: 'white',
            padding: '8px 20px',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '700'
          }}>
            {event.category}
          </div>
        </div>

        {/* Title */}
        <h1 style={{
          fontSize: '36px',
          fontWeight: '700',
          marginBottom: '16px',
          color: '#111827'
        }}>
          {event.title}
        </h1>

        {/* Date, Location, Capacity */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
          padding: '20px',
          background: '#f9fafb',
          borderRadius: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>📅</span>
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>DATE & TIME</div>
              <div style={{ fontWeight: '600', color: '#111827' }}>{formatDate(event.dateStart)}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>📍</span>
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>LOCATION</div>
              <div style={{ fontWeight: '600', color: '#111827' }}>{event.location}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>👥</span>
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>CAPACITY</div>
              <div style={{ fontWeight: '600', color: '#111827' }}>
                {event.registeredCount || 0} / {event.capacity} registered
              </div>
            </div>
          </div>
        </div>

        {/* Registration Button */}
        {user?.role === 'Volunteer' && (
          <div style={{ marginTop: '24px' }}>
            {registrationStatus === 'pending' && (
              <div style={{
                background: '#fef3c7',
                color: '#92400e',
                padding: '12px 20px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>⏳</span>
                <span style={{ fontWeight: '600' }}>Registration Pending - Awaiting organizer approval</span>
              </div>
            )}
            {registrationStatus === 'approved' && (
              <div style={{
                background: '#d1fae5',
                color: '#065f46',
                padding: '12px 20px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>✅</span>
                <span style={{ fontWeight: '600' }}>You are registered for this event!</span>
              </div>
            )}
            {registrationStatus === 'rejected' && (
              <div style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '12px 20px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>❌</span>
                <span style={{ fontWeight: '600' }}>Registration was declined</span>
              </div>
            )}
            {canRegister && !isEventPast && (
              <button
                onClick={handleRegister}
                disabled={registering}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: registering ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '16px',
                  width: '100%',
                  opacity: registering ? 0.7 : 1,
                  boxShadow: '0 4px 6px rgba(102, 126, 234, 0.25)'
                }}
              >
                {registering ? 'Registering...' : '✨ Register for this Event'}
              </button>
            )}
            {isEventPast && !registrationStatus && (
              <div style={{
                background: '#f3f4f6',
                color: '#6b7280',
                padding: '12px 20px',
                borderRadius: '8px',
                textAlign: 'center',
                fontWeight: '600'
              }}>
                This event has already passed
              </div>
            )}
          </div>
        )}

        {user?.role === 'Organizer' && (
          <Link
            to="/volunteers"
            style={{
              display: 'inline-block',
              background: '#667eea',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              marginTop: '16px'
            }}
          >
            Manage Volunteers →
          </Link>
        )}
      </div>

      {/* Event Description */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '32px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '16px' }}>
          About This Event
        </h2>
        <p style={{
          color: '#4b5563',
          fontSize: '16px',
          lineHeight: '1.8',
          whiteSpace: 'pre-wrap'
        }}>
          {event.description}
        </p>
      </div>

      {/* Additional Details */}
      {(event.requiredSkills?.length > 0 || event.tags?.length > 0) && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          {event.requiredSkills?.length > 0 && (
            <div style={{ marginBottom: event.tags?.length > 0 ? '24px' : '0' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '12px' }}>
                Required Skills
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {event.requiredSkills.map((skill, index) => (
                  <span
                    key={index}
                    style={{
                      background: '#ede9fe',
                      color: '#6b21a8',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {event.tags?.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '12px' }}>
                Tags
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {event.tags.map((tag, index) => (
                  <span
                    key={index}
                    style={{
                      background: '#dbeafe',
                      color: '#1e40af',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
