import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function VolunteerEventDetails() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    fetchEventDetails()
  }, [eventId])

  const fetchEventDetails = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/events/registered/${eventId}`)
      setData(response)
    } catch (error) {
      console.error('Error fetching event details:', error)
      alert(error.error || 'Failed to load event details')
      navigate('/my-registrations')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!confirm('Are you sure you want to cancel your registration for this event?')) {
      return
    }

    try {
      setCancelling(true)
      // Find the registration ID from my-registrations
      const regResponse = await api.getMyRegistrations()
      const registration = regResponse.registrations?.find(
        r => (r.event?._id === eventId || r.event === eventId)
      )
      
      if (registration) {
        await api.cancelRegistration(registration._id)
        alert('Registration cancelled successfully')
        navigate('/my-registrations')
      }
    } catch (error) {
      console.error('Error cancelling registration:', error)
      alert(error.error || 'Failed to cancel registration')
    } finally {
      setCancelling(false)
    }
  }

  const downloadEventInfo = () => {
    // Create a simple text file with event info
    const eventInfo = `
EVENT DETAILS
=============

Title: ${data.event.title}
Date: ${formatDateTime(data.event.dateStart)}
Location: ${data.event.location}
Address: ${data.event.address || data.event.location}

Description:
${data.event.description}

Organizer: ${data.event.organizer?.organizationName || data.event.organizer?.ngoName || data.event.organizer?.name}
Contact: ${data.event.organizer?.email}

Registration Status: ${data.registration.status.toUpperCase()}
Registered On: ${new Date(data.registration.registeredAt).toLocaleString()}

${data.attendance ? `
ATTENDANCE
Check-in: ${data.attendance.checkInTime ? new Date(data.attendance.checkInTime).toLocaleString() : 'Not checked in'}
Check-out: ${data.attendance.checkOutTime ? new Date(data.attendance.checkOutTime).toLocaleString() : 'Not checked out'}
Hours Logged: ${data.attendance.hoursLogged || 0} hours
` : ''}

Estimated Duration: ${data.estimatedHours} hours
    `

    const blob = new Blob([eventInfo], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.event.title.replace(/[^a-z0-9]/gi, '_')}_details.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const formatDateTime = (dateString) => {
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

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return { bg: '#d1fae5', color: '#065f46', icon: '✅' }
      case 'pending': return { bg: '#fef3c7', color: '#92400e', icon: '⏳' }
      case 'rejected': return { bg: '#fee2e2', color: '#991b1b', icon: '❌' }
      default: return { bg: '#f3f4f6', color: '#374151', icon: '❓' }
    }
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

  if (!data) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <h2>Event Not Found</h2>
      </div>
    )
  }

  const { event, registration, attendance, estimatedHours, canCancel } = data
  const statusStyle = getStatusColor(registration.status)

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      {/* Header with Back Button */}
      <div style={{ marginBottom: '24px' }}>
        <button
          onClick={() => navigate('/my-registrations')}
          style={{
            background: 'transparent',
            border: '1px solid #e5e7eb',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#6b7280',
            fontWeight: '600',
            fontSize: '15px'
          }}
        >
          ← Back to My Registrations
        </button>
      </div>

      {/* Status Card - Prominent Display */}
      <div style={{
        background: statusStyle.bg,
        border: `2px solid ${statusStyle.color}`,
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: '48px' }}>{statusStyle.icon}</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ 
            color: statusStyle.color, 
            fontSize: '24px', 
            fontWeight: '700',
            margin: '0 0 8px 0'
          }}>
            Registration {registration.status.toUpperCase()}
          </h3>
          <p style={{ color: statusStyle.color, margin: 0, fontSize: '14px' }}>
            Registered on {new Date(registration.registeredAt).toLocaleDateString('en-US', {
              month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
          {registration.approvedAt && (
            <p style={{ color: statusStyle.color, margin: '4px 0 0 0', fontSize: '14px' }}>
              Approved on {new Date(registration.approvedAt).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Main Content Column */}
        <div>
          {/* Event Summary Card */}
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
              fontSize: '32px',
              fontWeight: '700',
              marginBottom: '24px',
              color: '#111827'
            }}>
              {event.title}
            </h1>

            {/* Event Info Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '20px',
              marginBottom: '24px',
              padding: '24px',
              background: '#f9fafb',
              borderRadius: '10px'
            }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>📅</span>
                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                    DATE & TIME
                  </div>
                  <div style={{ fontWeight: '600', color: '#111827', fontSize: '15px' }}>
                    {formatDateTime(event.dateStart)}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>📍</span>
                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                    LOCATION
                  </div>
                  <div style={{ fontWeight: '600', color: '#111827', fontSize: '15px' }}>
                    {event.location}
                  </div>
                  {event.address && event.address !== event.location && (
                    <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                      {event.address}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>⏱️</span>
                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                    DURATION
                  </div>
                  <div style={{ fontWeight: '600', color: '#111827', fontSize: '15px' }}>
                    {estimatedHours} hours (estimated)
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>👥</span>
                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                    CAPACITY
                  </div>
                  <div style={{ fontWeight: '600', color: '#111827', fontSize: '15px' }}>
                    {event.registeredCount || 0} / {event.capacity} volunteers
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '12px' }}>
                Event Description
              </h3>
              <p style={{
                color: '#4b5563',
                fontSize: '15px',
                lineHeight: '1.8',
                whiteSpace: 'pre-wrap'
              }}>
                {event.description}
              </p>
            </div>

            {/* Organizer Info */}
            <div style={{
              marginTop: '24px',
              padding: '20px',
              background: '#f0fdf4',
              borderRadius: '10px',
              borderLeft: '4px solid #10b981'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#065f46' }}>
                👤 Organized By
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {event.organizer?.profilePhoto && (
                  <img
                    src={event.organizer.profilePhoto}
                    alt={event.organizer.name}
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: '600', color: '#111827', fontSize: '16px' }}>
                    {event.organizer?.organizationName || event.organizer?.ngoName || event.organizer?.name}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    📧 {event.organizer?.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Registration Notes */}
            {registration.notes && (
              <div style={{
                marginTop: '20px',
                padding: '16px',
                background: '#fef3c7',
                borderRadius: '8px',
                borderLeft: '4px solid #f59e0b'
              }}>
                <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#92400e', marginBottom: '8px' }}>
                  📝 Your Registration Notes
                </h4>
                <p style={{ color: '#78350f', fontSize: '14px', margin: 0 }}>
                  {registration.notes}
                </p>
              </div>
            )}
          </div>

          {/* Organizer Message Section */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              📢 Important Instructions
            </h3>
            <div style={{
              padding: '16px',
              background: '#eff6ff',
              borderRadius: '8px',
              borderLeft: '4px solid #3b82f6'
            }}>
              <p style={{ color: '#1e40af', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                {event.organizerMessage || 'Please arrive 15 minutes early. Bring your ID and any necessary equipment. For any questions, contact the organizer via email.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div>
          {/* Attendance Panel */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ✅ Attendance Status
            </h3>

            {attendance ? (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{
                    padding: '12px',
                    background: attendance.checkInTime ? '#d1fae5' : '#fee2e2',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                      CHECK-IN
                    </div>
                    <div style={{ fontWeight: '700', color: attendance.checkInTime ? '#065f46' : '#991b1b', fontSize: '16px' }}>
                      {attendance.checkInTime ? formatTime(attendance.checkInTime) : 'Not Checked In'}
                    </div>
                  </div>

                  <div style={{
                    padding: '12px',
                    background: attendance.checkOutTime ? '#d1fae5' : '#f3f4f6',
                    borderRadius: '8px'
                  }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>
                      CHECK-OUT
                    </div>
                    <div style={{ fontWeight: '700', color: attendance.checkOutTime ? '#065f46' : '#6b7280', fontSize: '16px' }}>
                      {attendance.checkOutTime ? formatTime(attendance.checkOutTime) : 'Pending'}
                    </div>
                  </div>
                </div>

                <div style={{
                  padding: '16px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '10px',
                  textAlign: 'center',
                  color: 'white'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '4px', opacity: 0.9 }}>
                    TOTAL HOURS LOGGED
                  </div>
                  <div style={{ fontSize: '32px', fontWeight: '700' }}>
                    {attendance.hoursLogged || 0}
                  </div>
                  <div style={{ fontSize: '14px', opacity: 0.9 }}>hours</div>
                </div>
              </>
            ) : (
              <div style={{
                padding: '24px',
                textAlign: 'center',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '2px dashed #e5e7eb'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
                  Attendance tracking will be available on event day
                </p>
              </div>
            )}

            {/* QR Code Section (Placeholder) */}
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <div style={{
                padding: '20px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '2px dashed #e5e7eb'
              }}>
                <div style={{ fontSize: '64px', marginBottom: '8px' }}>📱</div>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                  QR Code check-in available on event day
                </p>
              </div>
            </div>
          </div>

          {/* Impact Metrics */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🎯 Impact Metrics
            </h3>
            <div style={{
              padding: '16px',
              background: '#fef3c7',
              borderRadius: '8px',
              textAlign: 'center',
              marginBottom: '12px'
            }}>
              <div style={{ fontSize: '12px', color: '#92400e', fontWeight: '600', marginBottom: '4px' }}>
                EVENT GOAL
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#78350f' }}>
                {event.impactGoal || 'Make a difference'}
              </div>
            </div>
            <div style={{
              padding: '16px',
              background: '#d1fae5',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#065f46', fontWeight: '600', marginBottom: '4px' }}>
                CURRENT PROGRESS
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#047857' }}>
                {event.currentImpact || 'In Progress'}
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
              Actions
            </h3>
            
            <button
              onClick={downloadEventInfo}
              style={{
                width: '100%',
                padding: '14px',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '12px',
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              📥 Download Event Info
            </button>

            {canCancel && (
              <button
                onClick={handleCancelRegistration}
                disabled={cancelling}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: cancelling ? '#9ca3af' : '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: cancelling ? 'not-allowed' : 'pointer',
                  fontSize: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {cancelling ? '⏳ Cancelling...' : '❌ Cancel Registration'}
              </button>
            )}

            {!canCancel && registration.status !== 'rejected' && (
              <div style={{
                padding: '12px',
                background: '#f3f4f6',
                borderRadius: '8px',
                textAlign: 'center',
                fontSize: '13px',
                color: '#6b7280'
              }}>
                ℹ️ Registration cannot be cancelled at this time
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
