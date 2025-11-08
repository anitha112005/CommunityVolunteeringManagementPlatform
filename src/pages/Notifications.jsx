import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function Notifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, unread, read

  useEffect(() => {
    fetchNotifications()
  }, [])

  async function fetchNotifications() {
    try {
      setLoading(true)
      const response = await api.get('/notifications')
      setNotifications(response.notifications || [])
    } catch (error) {
      console.error('Error fetching notifications:', error)
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  async function markAsRead(notificationId) {
    try {
      await api.put(`/notifications/${notificationId}/read`, {})
      setNotifications(notifications.map(n => 
        n._id === notificationId ? { ...n, isRead: true } : n
      ))
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  async function markAllAsRead() {
    try {
      await api.put('/notifications/mark-all-read', {})
      setNotifications(notifications.map(n => ({ ...n, isRead: true })))
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  async function deleteNotification(notificationId) {
    try {
      await api.delete(`/notifications/${notificationId}`)
      setNotifications(notifications.filter(n => n._id !== notificationId))
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  function handleNotificationClick(notification) {
    if (!notification.isRead) {
      markAsRead(notification._id)
    }
    
    // Navigate based on notification type and user role
    if (user.role === 'Volunteer') {
      // For volunteers, navigate to my registrations or event details
      if (notification.type === 'REGISTRATION_APPROVED' || notification.type === 'REGISTRATION_REJECTED') {
        navigate('/my-registrations')
      } else if (notification.type === 'BADGE_EARNED') {
        navigate('/gamification')
      } else if (notification.relatedEventId) {
        // Navigate to event details for NEW_EVENT, EVENT_REMINDER, etc.
        const eventId = notification.relatedEventId._id || notification.relatedEventId
        navigate(`/events/${eventId}`)
      }
    } else if (user.role === 'Organizer') {
      // For organizers, navigate to volunteer management or event details
      if (notification.type === 'EVENT_REGISTERED') {
        navigate('/volunteers')
      } else if (notification.relatedEventId) {
        const eventId = notification.relatedEventId._id || notification.relatedEventId
        navigate(`/events/${eventId}`)
      }
    } else {
      // For NGO/Admin, navigate to event details if available
      if (notification.relatedEventId) {
        const eventId = notification.relatedEventId._id || notification.relatedEventId
        navigate(`/events/${eventId}`)
      }
    }
  }

  function getNotificationIcon(type) {
    switch (type) {
      case 'EVENT_REGISTERED':
        return '📥'
      case 'REGISTRATION_APPROVED':
        return '🎉'
      case 'REGISTRATION_REJECTED':
        return '❌'
      case 'EVENT_REMINDER':
        return '⏰'
      case 'EVENT_CANCELLED':
        return '🚫'
      case 'EVENT_UPDATED':
        return '✏️'
      case 'NEW_EVENT':
        return '🎯'
      case 'BADGE_EARNED':
        return '🏆'
      default:
        return '🔔'
    }
  }

  function formatDate(date) {
    const now = new Date()
    const notifDate = new Date(date)
    const diffMs = now - notifDate
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    
    return notifDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead
    if (filter === 'read') return n.isRead
    return true
  })

  const unreadCount = notifications.filter(n => !n.isRead).length

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="spinner"></div>
          <p style={{ marginTop: '20px', color: '#6b7280' }}>Loading notifications...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-icon">🔔</span>
            Notifications
          </h1>
          <p className="page-subtitle">
            Stay updated with your events and registrations
          </p>
        </div>
        {unreadCount > 0 && (
          <button 
            className="btn secondary"
            onClick={markAllAsRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '24px',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '12px'
      }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '8px 16px',
            border: 'none',
            background: filter === 'all' ? '#10b981' : 'transparent',
            color: filter === 'all' ? 'white' : '#6b7280',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: filter === 'all' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          style={{
            padding: '8px 16px',
            border: 'none',
            background: filter === 'unread' ? '#10b981' : 'transparent',
            color: filter === 'unread' ? 'white' : '#6b7280',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: filter === 'unread' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('read')}
          style={{
            padding: '8px 16px',
            border: 'none',
            background: filter === 'read' ? '#10b981' : 'transparent',
            color: filter === 'read' ? 'white' : '#6b7280',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: filter === 'read' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          Read ({notifications.length - unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔔</div>
          <h3 className="empty-state-title">No notifications</h3>
          <p className="empty-state-text">
            {filter === 'unread' 
              ? "You're all caught up! No unread notifications."
              : filter === 'read'
              ? "No read notifications yet."
              : "You'll see notifications here when events are organized or your registrations are updated."}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredNotifications.map(notification => (
            <div
              key={notification._id}
              onClick={() => handleNotificationClick(notification)}
              style={{
                padding: '16px',
                background: notification.isRead ? 'white' : '#f0fdf4',
                border: `1px solid ${notification.isRead ? '#e5e7eb' : '#10b981'}`,
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ 
                  fontSize: '32px', 
                  lineHeight: '1',
                  flexShrink: 0
                }}>
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: '4px'
                  }}>
                    <h4 style={{ 
                      margin: 0, 
                      fontSize: '16px', 
                      fontWeight: notification.isRead ? '500' : '700',
                      color: '#1f2937'
                    }}>
                      {notification.title}
                    </h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteNotification(notification._id)
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        color: '#9ca3af',
                        fontSize: '18px',
                        lineHeight: '1'
                      }}
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </div>
                  
                  <p style={{ 
                    margin: '0 0 8px 0', 
                    color: '#4b5563',
                    fontSize: '14px',
                    lineHeight: '1.5'
                  }}>
                    {notification.content}
                  </p>
                  
                  {notification.relatedEventId && notification.relatedEventId.title && (
                    <div style={{
                      display: 'inline-block',
                      padding: '4px 8px',
                      background: '#f3f4f6',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      📅 {notification.relatedEventId.title}
                    </div>
                  )}
                  
                  <div style={{ 
                    fontSize: '12px', 
                    color: '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>{formatDate(notification.createdAt)}</span>
                    {!notification.isRead && (
                      <span style={{
                        width: '8px',
                        height: '8px',
                        background: '#10b981',
                        borderRadius: '50%',
                        display: 'inline-block'
                      }}></span>
                    )}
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
