import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all') // all, pending, approved, rejected

  useEffect(() => {
    fetchRegistrations()
  }, [])

  async function fetchRegistrations() {
    try {
      setLoading(true)
      const data = await api.getMyRegistrations()
      
      // Filter out completed events and sort by registration date (latest first)
      const upcomingRegistrations = data.registrations
        .filter(reg => {
          // Check if event is not completed (event end date is in the future or today)
          const eventEndDate = new Date(reg.event.dateEnd)
          const today = new Date()
          today.setHours(0, 0, 0, 0) // Reset time to start of day
          return eventEndDate >= today
        })
        .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
      
      setRegistrations(upcomingRegistrations)
    } catch (err) {
      console.error('Failed to fetch registrations:', err)
      setError('Failed to load registrations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCancelRegistration(registrationId) {
    if (!confirm('Are you sure you want to cancel this registration?')) return

    try {
      await api.cancelRegistration(registrationId)
      alert('Registration cancelled successfully')
      fetchRegistrations() // Refresh list
    } catch (err) {
      console.error('Failed to cancel registration:', err)
      alert('Failed to cancel registration. Please try again.')
    }
  }

  function getStatusBadge(status) {
    const statusConfig = {
      pending: { label: 'Pending', color: '#f59e0b', bg: '#fef3c7' },
      approved: { label: 'Approved', color: '#10b981', bg: '#d1fae5' },
      rejected: { label: 'Rejected', color: '#ef4444', bg: '#fee2e2' },
      waitlisted: { label: 'Waitlisted', color: '#6b7280', bg: '#f3f4f6' },
      cancelled: { label: 'Cancelled', color: '#6b7280', bg: '#f3f4f6' }
    }

    const config = statusConfig[status] || statusConfig.pending

    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 600,
        color: config.color,
        backgroundColor: config.bg
      }}>
        {config.label}
      </span>
    )
  }

  function formatDate(dateString) {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  function formatDateTime(dateString) {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  function isEventUpcoming(event) {
    const eventStartDate = new Date(event.dateStart)
    const today = new Date()
    return eventStartDate > today
  }

  function isEventOngoing(event) {
    const eventStartDate = new Date(event.dateStart)
    const eventEndDate = new Date(event.dateEnd)
    const today = new Date()
    return eventStartDate <= today && eventEndDate >= today
  }

  const filteredRegistrations = registrations.filter(reg => {
    if (filter === 'all') return true
    return reg.status === filter
  })

  if (loading) {
    return (
      <div className="dashboard">
        <h1 className="dashboard-title">My Registrations</h1>
        <p style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Loading your registrations...
        </p>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="dashboard-title">My Registrations</h1>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>
          Track your event registrations and their status
        </p>
      </div>

      {error && (
        <div style={{
          padding: '16px',
          backgroundColor: '#fee2e2',
          color: '#ef4444',
          borderRadius: '8px',
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        borderBottom: '2px solid #e5e7eb',
        paddingBottom: '0'
      }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            borderBottom: filter === 'all' ? '2px solid #16a085' : '2px solid transparent',
            color: filter === 'all' ? '#16a085' : '#6b7280',
            fontWeight: filter === 'all' ? 700 : 500,
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          All ({registrations.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            borderBottom: filter === 'pending' ? '2px solid #16a085' : '2px solid transparent',
            color: filter === 'pending' ? '#16a085' : '#6b7280',
            fontWeight: filter === 'pending' ? 700 : 500,
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          Pending ({registrations.filter(r => r.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('approved')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            borderBottom: filter === 'approved' ? '2px solid #16a085' : '2px solid transparent',
            color: filter === 'approved' ? '#16a085' : '#6b7280',
            fontWeight: filter === 'approved' ? 700 : 500,
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          Approved ({registrations.filter(r => r.status === 'approved').length})
        </button>
        <button
          onClick={() => setFilter('rejected')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            borderBottom: filter === 'rejected' ? '2px solid #16a085' : '2px solid transparent',
            color: filter === 'rejected' ? '#16a085' : '#6b7280',
            fontWeight: filter === 'rejected' ? 700 : 500,
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          Rejected ({registrations.filter(r => r.status === 'rejected').length})
        </button>
      </div>

      {/* Registrations List */}
      {filteredRegistrations.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#f9fafb',
          borderRadius: '12px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
          <h3 style={{ margin: '0 0 8px 0', color: '#1f2937' }}>
            {filter === 'all' ? 'No registrations yet' : `No ${filter} registrations`}
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            {filter === 'all' 
              ? 'Start by registering for upcoming events' 
              : `You don't have any ${filter} registrations`}
          </p>
          <Link to="/dashboard/events" className="btn primary">
            Browse Events
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredRegistrations.map(registration => (
            <div
              key={registration._id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '24px',
                backgroundColor: 'white',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#16a085'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  {/* Event Status Tag */}
                  {isEventOngoing(registration.event) && (
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#16a085',
                      backgroundColor: '#d1fae5',
                      marginBottom: '8px',
                      display: 'inline-block'
                    }}>
                      🔴 ONGOING
                    </span>
                  )}
                  {isEventUpcoming(registration.event) && (
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#3b82f6',
                      backgroundColor: '#dbeafe',
                      marginBottom: '8px',
                      display: 'inline-block'
                    }}>
                      📅 UPCOMING
                    </span>
                  )}

                  <h3 style={{ 
                    margin: '8px 0', 
                    color: '#1f2937',
                    fontSize: '20px',
                    fontWeight: 700
                  }}>
                    {registration.event.title}
                  </h3>

                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: '16px', 
                    marginTop: '12px',
                    color: '#6b7280',
                    fontSize: '14px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📍</span>
                      <span>{registration.event.location}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📅</span>
                      <span>{formatDate(registration.event.dateStart)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👤</span>
                      <span>{registration.event.registeredCount || 0} / {registration.event.capacity} registered</span>
                    </div>
                  </div>

                  {/* Attendance Status */}
                  {registration.attendance && (
                    <div style={{
                      marginTop: '16px',
                      padding: '14px',
                      background: (registration.attendance.attendancePercentage || 0) === 100
                        ? 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)'
                        : (registration.attendance.attendancePercentage || 0) > 0
                        ? 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)'
                        : '#f5f5f5',
                      borderRadius: '10px',
                      border: `2px solid ${(registration.attendance.attendancePercentage || 0) === 100 ? '#4caf50' : (registration.attendance.attendancePercentage || 0) > 0 ? '#ff9800' : '#9e9e9e'}`
                    }}>
                      <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '10px', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>
                          {(registration.attendance.attendancePercentage || 0) === 100 ? '✅' : (registration.attendance.attendancePercentage || 0) > 0 ? '⏱️' : '📊'}
                        </span>
                        <span>Attendance Status</span>
                        {(registration.attendance.attendancePercentage || 0) > 0 && (
                          <span style={{ 
                            marginLeft: 'auto',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '16px',
                            fontWeight: '800',
                            background: (registration.attendance.attendancePercentage || 0) === 100 ? '#4caf50' : '#ff9800',
                            color: 'white'
                          }}>
                            {registration.attendance.attendancePercentage || 0}%
                          </span>
                        )}
                      </div>
                      {registration.attendance.hasCheckedIn && (
                        <div style={{ fontSize: '13px', color: '#1f2937', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ minWidth: '24px' }}>✅</span>
                          <div>
                            <strong>Checked In:</strong>
                            <div style={{ color: '#666', fontSize: '12px', marginTop: '2px' }}>
                              {new Date(registration.attendance.checkInTime).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      )}
                      {registration.attendance.hasCheckedOut && (
                        <>
                          <div style={{ fontSize: '13px', color: '#1f2937', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ minWidth: '24px' }}>🚪</span>
                            <div>
                              <strong>Checked Out:</strong>
                              <div style={{ color: '#666', fontSize: '12px', marginTop: '2px' }}>
                                {new Date(registration.attendance.checkOutTime).toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <div style={{
                            marginTop: '10px',
                            padding: '10px',
                            background: 'rgba(76, 175, 80, 0.2)',
                            borderRadius: '8px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '12px', color: '#2e7d32', fontWeight: '600', marginBottom: '4px' }}>
                              ⏱️ TOTAL HOURS LOGGED
                            </div>
                            <div style={{ fontSize: '24px', color: '#1b5e20', fontWeight: '900' }}>
                              {registration.attendance.hoursLogged || 0} hours
                            </div>
                          </div>
                          {registration.attendance.rewardsAwarded && (
                            <div style={{
                              marginTop: '10px',
                              padding: '10px',
                              background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
                              borderRadius: '8px',
                              border: '2px solid #ffa000'
                            }}>
                              <div style={{ fontSize: '12px', color: '#e65100', fontWeight: '700', marginBottom: '6px', textAlign: 'center' }}>
                                🏆 REWARDS EARNED
                              </div>
                              <div style={{ fontSize: '18px', color: '#bf360c', fontWeight: '900', textAlign: 'center' }}>
                                +{registration.attendance.pointsAwarded || 0} Points
                              </div>
                              {registration.attendance.badgesAwarded && registration.attendance.badgesAwarded.length > 0 && (
                                <div style={{ fontSize: '11px', color: '#d84315', marginTop: '6px', textAlign: 'center' }}>
                                  🎖️ Badges: {registration.attendance.badgesAwarded.join(', ')}
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                      {!registration.attendance.hasCheckedIn && !registration.attendance.hasCheckedOut && (
                        <div style={{ fontSize: '12px', color: '#666', fontStyle: 'italic', textAlign: 'center' }}>
                          Scan QR code at event to mark attendance
                        </div>
                      )}
                      {registration.attendance.hasCheckedIn && !registration.attendance.hasCheckedOut && (
                        <div style={{ fontSize: '12px', color: '#e65100', fontWeight: '600', marginTop: '8px', textAlign: 'center', padding: '8px', background: 'rgba(255, 152, 0, 0.2)', borderRadius: '6px' }}>
                          ⚠️ Don't forget to scan the check-out QR to complete attendance and earn rewards!
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ 
                    marginTop: '16px',
                    padding: '12px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '8px',
                    fontSize: '13px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ color: '#6b7280' }}>Registered on:</span>
                      <span style={{ color: '#1f2937', fontWeight: 600 }}>
                        {formatDateTime(registration.registeredAt)}
                      </span>
                    </div>
                    {registration.approvedAt && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#6b7280' }}>Approved on:</span>
                        <span style={{ color: '#1f2937', fontWeight: 600 }}>
                          {formatDateTime(registration.approvedAt)}
                        </span>
                      </div>
                    )}
                  </div>

                  {registration.notes && (
                    <div style={{ 
                      marginTop: '12px',
                      padding: '12px',
                      backgroundColor: '#fef3c7',
                      borderLeft: '3px solid #f59e0b',
                      borderRadius: '4px',
                      fontSize: '14px',
                      color: '#92400e'
                    }}>
                      <strong>Your note:</strong> {registration.notes}
                    </div>
                  )}
                </div>

                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'flex-end',
                  gap: '12px',
                  marginLeft: '24px'
                }}>
                  {getStatusBadge(registration.status)}
                  
                  {registration.status === 'pending' && (
                    <button
                      onClick={() => handleCancelRegistration(registration._id)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: 'white',
                        color: '#ef4444',
                        border: '1px solid #ef4444',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#ef4444'
                        e.currentTarget.style.color = 'white'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white'
                        e.currentTarget.style.color = '#ef4444'
                      }}
                    >
                      Cancel Registration
                    </button>
                  )}

                  {registration.status === 'approved' && (
                    <Link
                      to={`/registered-events/${registration.event._id || registration.event}`}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#16a085',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        textDecoration: 'none',
                        transition: 'all 0.2s'
                      }}
                    >
                      View Event Details
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Section */}
      {registrations.length > 0 && (
        <div style={{
          marginTop: '40px',
          padding: '24px',
          backgroundColor: '#f9fafb',
          borderRadius: '12px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px'
        }}>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#16a085' }}>
              {registrations.length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
              Total Registrations
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#10b981' }}>
              {registrations.filter(r => r.status === 'approved').length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
              Approved
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#f59e0b' }}>
              {registrations.filter(r => r.status === 'pending').length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
              Pending Approval
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#3b82f6' }}>
              {registrations.filter(r => isEventUpcoming(r.event)).length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
              Upcoming Events
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
