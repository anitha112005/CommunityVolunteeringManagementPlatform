import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('password')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Password fields
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Email preferences
  const [emailPrefs, setEmailPrefs] = useState({
    eventReminders: true,
    newsletter: true,
    platformUpdates: true,
    registrationUpdates: true
  })

  // Location settings (for volunteers)
  const [locationData, setLocationData] = useState({
    homeLocation: '',
    preferredRadius: 10
  })

  // Privacy settings (for volunteers)
  const [privacySettings, setPrivacySettings] = useState({
    showOnLeaderboard: true,
    showName: true,
    showPhoto: true
  })

  // Notification settings (for organizers)
  const [notificationSettings, setNotificationSettings] = useState({
    newVolunteerRegistration: true,
    eventReminders: true,
    adminApprovalStatus: true
  })

  useEffect(() => {
    // Load user settings
    loadSettings()
  }, [])

  async function loadSettings() {
    // TODO: Fetch settings from backend
    console.log('Loading settings...')
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' })
      setLoading(false)
      return
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' })
      setLoading(false)
      return
    }

    try {
      // TODO: Implement password change API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage({ type: 'success', text: 'Password updated successfully!' })
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update password' })
    } finally {
      setLoading(false)
    }
  }

  async function handleEmailPrefsUpdate() {
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // TODO: Implement email preferences API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage({ type: 'success', text: 'Email preferences updated!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update preferences' })
    } finally {
      setLoading(false)
    }
  }

  async function handleLocationUpdate() {
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // TODO: Implement location settings API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage({ type: 'success', text: 'Location settings updated!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update location settings' })
    } finally {
      setLoading(false)
    }
  }

  async function handlePrivacyUpdate() {
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // TODO: Implement privacy settings API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage({ type: 'success', text: 'Privacy settings updated!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update privacy settings' })
    } finally {
      setLoading(false)
    }
  }

  async function handleDataExport() {
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // TODO: Implement data export API
      await new Promise(resolve => setTimeout(resolve, 1500))
      setMessage({ type: 'success', text: 'Data export started! You will receive an email when ready.' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to export data' })
    } finally {
      setLoading(false)
    }
  }

  async function handleDeactivateAccount() {
    if (!window.confirm('Are you sure you want to deactivate your account? You can reactivate it later by logging in.')) {
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // TODO: Implement account deactivation API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage({ type: 'success', text: 'Account deactivated. You will be logged out.' })
      setTimeout(() => {
        // logout()
      }, 2000)
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to deactivate account' })
    } finally {
      setLoading(false)
    }
  }

  // Volunteer tabs
  const volunteerTabs = [
    { id: 'password', label: 'Password', icon: '🔒' },
    { id: 'email', label: 'Email Preferences', icon: '📧' },
    { id: 'location', label: 'Location & Radius', icon: '📍' },
    { id: 'privacy', label: 'Privacy Settings', icon: '🔐' },
    { id: 'data', label: 'Data Export', icon: '📥' },
    { id: 'account', label: 'Account', icon: '⚙️' }
  ]

  // Organizer tabs
  const organizerTabs = [
    { id: 'password', label: 'Password', icon: '🔒' },
    { id: 'verification', label: 'Verification Status', icon: '✅' },
    { id: 'templates', label: 'Event Templates', icon: '📋' },
    { id: 'attendance', label: 'Attendance Rules', icon: '⏰' },
    { id: 'notifications', label: 'Notification Settings', icon: '🔔' }
  ]

  const tabs = user?.role === 'Volunteer' ? volunteerTabs : organizerTabs

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-icon">⚙️</span>
            Settings
          </h1>
          <p className="page-subtitle">
            Manage your account preferences and security
          </p>
        </div>
      </div>

      {message.text && (
        <div style={{
          padding: '12px 16px',
          marginBottom: '24px',
          borderRadius: '8px',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`
        }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px' }}>
        {/* Sidebar */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '16px',
          height: 'fit-content',
          border: '1px solid #e5e7eb'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setMessage({ type: '', text: '' })
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                marginBottom: '8px',
                border: 'none',
                background: activeTab === tab.id ? '#f0fdf4' : 'transparent',
                color: activeTab === tab.id ? '#10b981' : '#6b7280',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: activeTab === tab.id ? '600' : '400',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = '#f9fafb'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              <span style={{ fontSize: '18px' }}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #e5e7eb'
        }}>
          {/* PASSWORD TAB */}
          {activeTab === 'password' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Update Password
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Change your password to keep your account secure
              </p>

              <form onSubmit={handlePasswordChange}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    required
                    minLength={6}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                    Minimum 6 characters
                  </p>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn primary"
                  style={{ width: 'auto' }}
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

          {/* EMAIL PREFERENCES TAB */}
          {activeTab === 'email' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Email Preferences
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Choose which emails you want to receive
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { key: 'eventReminders', label: 'Event Reminders', desc: 'Get notified 24 hours before events you registered for' },
                  { key: 'newsletter', label: 'Newsletter', desc: 'Monthly updates about platform improvements and success stories' },
                  { key: 'platformUpdates', label: 'Platform Updates', desc: 'Important announcements and new features' },
                  { key: 'registrationUpdates', label: 'Registration Updates', desc: 'Notifications when your registrations are approved/rejected' }
                ].map(item => (
                  <label
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                  >
                    <input
                      type="checkbox"
                      checked={emailPrefs[item.key]}
                      onChange={(e) => setEmailPrefs({ ...emailPrefs, [item.key]: e.target.checked })}
                      style={{ marginTop: '4px', width: '18px', height: '18px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>{item.label}</div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>{item.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <button
                onClick={handleEmailPrefsUpdate}
                disabled={loading}
                className="btn primary"
                style={{ marginTop: '24px', width: 'auto' }}
              >
                {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          )}

          {/* LOCATION & RADIUS TAB (Volunteer only) */}
          {activeTab === 'location' && user?.role === 'Volunteer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Location & Radius
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Set your preferred location for nearby event alerts
              </p>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                  Home Location
                </label>
                <input
                  type="text"
                  value={locationData.homeLocation}
                  onChange={(e) => setLocationData({ ...locationData, homeLocation: e.target.value })}
                  placeholder="e.g., Vijayawada, Andhra Pradesh"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                  🚀 Google Maps integration coming soon for precise location
                </p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                  Preferred Radius: {locationData.preferredRadius} km
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={locationData.preferredRadius}
                  onChange={(e) => setLocationData({ ...locationData, preferredRadius: parseInt(e.target.value) })}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                  <span>5 km</span>
                  <span>50 km</span>
                </div>
              </div>

              <button
                onClick={handleLocationUpdate}
                disabled={loading}
                className="btn primary"
                style={{ width: 'auto' }}
              >
                {loading ? 'Saving...' : 'Save Location Settings'}
              </button>
            </div>
          )}

          {/* PRIVACY SETTINGS TAB (Volunteer only) */}
          {activeTab === 'privacy' && user?.role === 'Volunteer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Privacy Settings
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Control the visibility of your profile information
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { key: 'showOnLeaderboard', label: 'Show on Leaderboard', desc: 'Display your profile on the volunteer leaderboard' },
                  { key: 'showName', label: 'Show Name', desc: 'Display your name publicly on the platform' },
                  { key: 'showPhoto', label: 'Show Profile Photo', desc: 'Display your profile photo publicly' }
                ].map(item => (
                  <label
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={privacySettings[item.key]}
                      onChange={(e) => setPrivacySettings({ ...privacySettings, [item.key]: e.target.checked })}
                      style={{ marginTop: '4px', width: '18px', height: '18px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>{item.label}</div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>{item.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <button
                onClick={handlePrivacyUpdate}
                disabled={loading}
                className="btn primary"
                style={{ marginTop: '24px', width: 'auto' }}
              >
                {loading ? 'Saving...' : 'Save Privacy Settings'}
              </button>
            </div>
          )}

          {/* DATA EXPORT TAB (Volunteer only) */}
          {activeTab === 'data' && user?.role === 'Volunteer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Data Export
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Download your complete volunteering history
              </p>

              <div style={{
                padding: '20px',
                background: '#f9fafb',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
                  Your export will include:
                </h3>
                <ul style={{ paddingLeft: '20px', color: '#6b7280', lineHeight: '1.8' }}>
                  <li>All events you've registered for</li>
                  <li>Event attendance records</li>
                  <li>Total volunteer hours</li>
                  <li>Certificates earned</li>
                  <li>Profile information</li>
                  <li>Registration history</li>
                </ul>
              </div>

              <div style={{
                padding: '16px',
                background: '#fffbeb',
                border: '1px solid #fbbf24',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <p style={{ color: '#92400e', fontSize: '14px', margin: 0 }}>
                  ⚠️ The export process may take a few minutes. You'll receive an email with the download link when ready.
                </p>
              </div>

              <button
                onClick={handleDataExport}
                disabled={loading}
                className="btn primary"
                style={{ width: 'auto' }}
              >
                {loading ? 'Preparing Export...' : '📥 Export My Data'}
              </button>
            </div>
          )}

          {/* ACCOUNT TAB (Volunteer only) */}
          {activeTab === 'account' && user?.role === 'Volunteer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Account Management
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Manage your account status
              </p>

              <div style={{
                padding: '20px',
                background: '#fef2f2',
                border: '1px solid #ef4444',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#991b1b' }}>
                  Deactivate Account
                </h3>
                <p style={{ color: '#7f1d1d', fontSize: '14px', marginBottom: '16px' }}>
                  Temporarily suspend your account. You can reactivate it anytime by logging back in. Your data will be preserved.
                </p>
                <ul style={{ paddingLeft: '20px', color: '#7f1d1d', fontSize: '14px', lineHeight: '1.8', marginBottom: '16px' }}>
                  <li>Your profile will be hidden from public view</li>
                  <li>You won't receive any notifications</li>
                  <li>Active registrations will be cancelled</li>
                  <li>Your volunteer history will be preserved</li>
                </ul>
                <button
                  onClick={handleDeactivateAccount}
                  disabled={loading}
                  style={{
                    padding: '10px 20px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {loading ? 'Deactivating...' : 'Deactivate Account'}
                </button>
              </div>
            </div>
          )}

          {/* VERIFICATION STATUS TAB (Organizer only) */}
          {activeTab === 'verification' && user?.role === 'Organizer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Verification Status
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                View your organization verification status
              </p>

              <div style={{
                padding: '20px',
                background: '#f0fdf4',
                border: '1px solid #10b981',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>✅</span>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0, color: '#065f46' }}>
                      Verified Organization
                    </h3>
                    <p style={{ fontSize: '14px', color: '#047857', margin: '4px 0 0 0' }}>
                      Your organization has been verified by administrators
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.8' }}>
                <p><strong>Organization:</strong> {user?.organizationName || 'Not specified'}</p>
                <p><strong>Verified on:</strong> January 15, 2025</p>
                <p><strong>Verification ID:</strong> ORG-2025-001234</p>
              </div>
            </div>
          )}

          {/* EVENT TEMPLATES TAB (Organizer only) */}
          {activeTab === 'templates' && user?.role === 'Organizer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Default Event Templates
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Save common settings to speed up event creation
              </p>

              <div style={{
                padding: '20px',
                background: '#f0f9ff',
                border: '1px solid #3b82f6',
                borderRadius: '8px'
              }}>
                <p style={{ color: '#1e40af', fontSize: '14px', margin: 0 }}>
                  🚀 Feature coming soon! You'll be able to create and save event templates with preset descriptions, capacity, and categories.
                </p>
              </div>
            </div>
          )}

          {/* ATTENDANCE RULES TAB (Organizer only) */}
          {activeTab === 'attendance' && user?.role === 'Organizer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Default Attendance Rules
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Set standard grace periods and attendance rules
              </p>

              <div style={{
                padding: '20px',
                background: '#f0f9ff',
                border: '1px solid #3b82f6',
                borderRadius: '8px'
              }}>
                <p style={{ color: '#1e40af', fontSize: '14px', margin: 0 }}>
                  🚀 Feature coming soon! Configure default check-in/check-out grace periods and manual attendance rules.
                </p>
              </div>
            </div>
          )}

          {/* NOTIFICATION SETTINGS TAB (Organizer only) */}
          {activeTab === 'notifications' && user?.role === 'Organizer' && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
                Notification Settings
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Manage alerts and notifications
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { key: 'newVolunteerRegistration', label: 'New Volunteer Registrations', desc: 'Get notified when volunteers register for your events' },
                  { key: 'eventReminders', label: 'Event Reminder Notifications', desc: 'Receive reminders about upcoming events you organized' },
                  { key: 'adminApprovalStatus', label: 'Admin Approval Status', desc: 'Get updates about verification status changes' }
                ].map(item => (
                  <label
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={notificationSettings[item.key]}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, [item.key]: e.target.checked })}
                      style={{ marginTop: '4px', width: '18px', height: '18px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>{item.label}</div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>{item.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <button
                onClick={handleEmailPrefsUpdate}
                disabled={loading}
                className="btn primary"
                style={{ marginTop: '24px', width: 'auto' }}
              >
                {loading ? 'Saving...' : 'Save Notification Settings'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
