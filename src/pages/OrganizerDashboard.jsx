import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import QRCodeLib from 'qrcode';
import '../styles/dashboard.css';

const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeQRCodes, setActiveQRCodes] = useState([]);
  const [qrImages, setQrImages] = useState({});
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchAllActiveQRCodes();
    
    // Refresh QR codes every 30 seconds
    const qrInterval = setInterval(fetchAllActiveQRCodes, 30000);
    
    // Update current time every second
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);
    
    return () => {
      clearInterval(qrInterval);
      clearInterval(timeInterval);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set default data if API fails
      setDashboardData({
        eventsCreated: user?.eventsCreated?.length || 0,
        totalVolunteers: 0,
        activeEvents: 0,
        myEvents: []
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllActiveQRCodes = async () => {
    try {
      // Get organizer's events
      const eventsResponse = await api.get('/events/my-events');
      const events = eventsResponse.events || [];
      
      const now = new Date();
      const activeQRs = [];
      
      // For each event, check if we should show QR codes
      for (const event of events) {
        const eventStart = new Date(event.dateStart);
        const eventEnd = new Date(event.dateEnd);
        const durationMinutes = (eventEnd - eventStart) / (1000 * 60);
        const validityMinutes = durationMinutes <= 60 ? 5 : 30;
        
        // Calculate time windows
        const checkInStart = eventStart;
        const checkInEnd = new Date(eventStart.getTime() + validityMinutes * 60 * 1000);
        const checkOutStart = new Date(eventEnd.getTime() - validityMinutes * 60 * 1000);
        const checkOutEnd = eventEnd;
        
        const isCheckInTime = now >= checkInStart && now <= checkInEnd;
        const isCheckOutTime = now >= checkOutStart && now <= checkOutEnd;
        
        // Only fetch QR codes if we're in a valid time window
        if (isCheckInTime || isCheckOutTime) {
          try {
            const qrResponse = await api.get(`/attendance/events/${event._id}/qr-codes`);
            
            if (qrResponse.activeQRCodes && qrResponse.activeQRCodes.length > 0) {
              for (const qr of qrResponse.activeQRCodes) {
                activeQRs.push({
                  ...qr,
                  eventTitle: event.title,
                  eventId: event._id
                });
                
                // Generate QR image
                try {
                  const qrImage = await QRCodeLib.toDataURL(qr.url, {
                    width: 200,
                    margin: 1,
                    color: {
                      dark: qr.type === 'CHECK_IN' ? '#10b981' : '#ef4444',
                      light: '#ffffff'
                    }
                  });
                  
                  setQrImages(prev => ({
                    ...prev,
                    [qr.code]: qrImage
                  }));
                } catch (qrErr) {
                  console.error('Error generating QR image:', qrErr);
                }
              }
            }
          } catch (err) {
            console.error(`Error fetching QR codes for event ${event._id}:`, err);
          }
        }
      }
      
      setActiveQRCodes(activeQRs);
    } catch (error) {
      console.error('Error fetching active QR codes:', error);
    }
  };

  const getTimeRemaining = (validUntil) => {
    const now = new Date();
    const end = new Date(validUntil);
    const diff = end - now;
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  if (loading) {
    return <div className="dashboard">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard" style={{ display: 'flex', gap: '20px', position: 'relative' }}>
      {/* Main Dashboard Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="dashboard-header">
          <h1 className="dashboard-title">Organizer Dashboard 📋</h1>
          <p className="dashboard-subtitle">
            {user?.organizationName || 'Manage your events and volunteers'}
          </p>
        </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <Link 
          to="/my-events" 
          className="stat-card" 
          style={{ textDecoration: 'none', cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-label">Events Created</span>
            <span className="stat-icon">🎯</span>
          </div>
          <div className="stat-value">{dashboardData?.eventsCreated || 0}</div>
          <div className="stat-change positive">
            <span>↑</span> Total events organized
          </div>
        </Link>

        <Link 
          to="/my-events" 
          className="stat-card" 
          style={{ textDecoration: 'none', cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-label">Active Events</span>
            <span className="stat-icon">📅</span>
          </div>
          <div className="stat-value">{dashboardData?.activeEvents || 0}</div>
          <div className="stat-change neutral">
            Currently running
          </div>
        </Link>

        <Link 
          to="/volunteers" 
          className="stat-card" 
          style={{ textDecoration: 'none', cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-label">Total Volunteers</span>
            <span className="stat-icon">👥</span>
          </div>
          <div className="stat-value">{dashboardData?.totalVolunteers || 0}</div>
          <div className="stat-change positive">
            <span>↑</span> Registered volunteers
          </div>
        </Link>

        <Link 
          to="/volunteers" 
          className="stat-card" 
          style={{ textDecoration: 'none', cursor: 'pointer' }}
        >
          <div className="stat-header">
            <span className="stat-label">Pending Approvals</span>
            <span className="stat-icon">⏳</span>
          </div>
          <div className="stat-value">{dashboardData?.pendingApprovals || 0}</div>
          <div className="stat-change neutral">
            Awaiting action
          </div>
        </Link>
      </div>

      {/* My Events Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">📋</span>
            My Events
          </h2>
          <Link to="/create-event" className="section-action">
            ➕ Create New Event
          </Link>
        </div>

        {dashboardData?.myEvents?.length > 0 ? (
          <div className="events-grid">
            {dashboardData.myEvents.map((event) => (
              <div key={event._id} className="event-card-mini">
                <h3 className="event-title">{event.title}</h3>
                <div className="event-meta">
                  <div className="event-meta-item">
                    📅 {new Date(event.date).toLocaleDateString()}
                  </div>
                  <div className="event-meta-item">
                    📍 {event.location}
                  </div>
                  <div className="event-meta-item">
                    👥 {event.registeredVolunteers || 0}/{event.volunteersNeeded}
                  </div>
                </div>
                <span className="event-status ongoing">Active</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3 className="empty-state-title">No Events Created Yet</h3>
            <p className="empty-state-text">Create your first event and start managing volunteers!</p>
            <Link to="/create-event" className="empty-state-action">
              Create Event
            </Link>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">📊</span>
            Recent Activity
          </h2>
          <Link to="/volunteers" className="section-action">
            View All →
          </Link>
        </div>

        <div className="activity-feed">
          <div className="activity-item">
            <div className="activity-icon">👤</div>
            <div className="activity-content">
              <p className="activity-text">New volunteer registration pending approval</p>
              <p className="activity-time">2 hours ago</p>
            </div>
          </div>

          <div className="activity-item">
            <div className="activity-icon">✅</div>
            <div className="activity-content">
              <p className="activity-text">5 volunteers checked in to Beach Cleanup</p>
              <p className="activity-time">5 hours ago</p>
            </div>
          </div>

          <div className="activity-item">
            <div className="activity-icon">📝</div>
            <div className="activity-content">
              <p className="activity-text">Event registration deadline approaching</p>
              <p className="activity-time">1 day ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">⚡</span>
            Quick Actions
          </h2>
        </div>

        <div className="events-grid">
          <Link to="/create-event" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">➕ Create Event</h3>
            <p className="event-meta-item">Post a new volunteering opportunity</p>
          </Link>

          <Link to="/my-events" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">📋 Manage Events</h3>
            <p className="event-meta-item">Edit and monitor your events</p>
          </Link>

          <Link to="/volunteers" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">👥 Manage Volunteers</h3>
            <p className="event-meta-item">Approve registrations and track attendance</p>
          </Link>

          <Link to="/analytics" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">📊 View Analytics</h3>
            <p className="event-meta-item">Insights and performance metrics</p>
          </Link>

          <Link to="/profile" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">🏢 Organization Profile</h3>
            <p className="event-meta-item">Update your organization details</p>
          </Link>
        </div>
      </div>
      </div>

      {/* QR Codes Sidebar */}
      <div style={{
        width: sidebarOpen ? '350px' : '0',
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        position: 'sticky',
        top: '20px',
        height: 'calc(100vh - 100px)',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Sidebar Header */}
        <div style={{
          padding: '20px',
          borderBottom: '2px solid #f3f4f6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: '12px 12px 0 0'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>
              📱 Active QR Codes
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', opacity: 0.9 }}>
              {activeQRCodes.length} active now
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {sidebarOpen ? '→' : '←'}
          </button>
        </div>

        {/* QR Codes List */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px'
        }}>
          {activeQRCodes.length > 0 ? (
            activeQRCodes.map((qr) => (
              <div
                key={qr.code}
                style={{
                  marginBottom: '16px',
                  padding: '16px',
                  background: qr.type === 'CHECK_IN' ? '#f0fdf4' : '#fef2f2',
                  border: `2px solid ${qr.type === 'CHECK_IN' ? '#86efac' : '#fca5a5'}`,
                  borderRadius: '12px'
                }}
              >
                {/* Event Title */}
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#1f2937',
                  marginBottom: '8px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {qr.eventTitle}
                </div>

                {/* QR Type Badge */}
                <div style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  background: qr.type === 'CHECK_IN' ? '#22c55e' : '#ef4444',
                  color: 'white',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  marginBottom: '12px'
                }}>
                  {qr.type === 'CHECK_IN' ? '✅ CHECK-IN' : '🚪 CHECK-OUT'}
                </div>

                {/* QR Code Image */}
                {qrImages[qr.code] && (
                  <div style={{
                    background: 'white',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '12px',
                    textAlign: 'center'
                  }}>
                    <img
                      src={qrImages[qr.code]}
                      alt={`${qr.type} QR Code`}
                      style={{
                        width: '100%',
                        maxWidth: '180px',
                        height: 'auto'
                      }}
                    />
                  </div>
                )}

                {/* Time Remaining */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  marginBottom: '8px'
                }}>
                  <span style={{ color: '#6b7280', fontWeight: '600' }}>⏱️ Time Left:</span>
                  <span style={{
                    color: qr.type === 'CHECK_IN' ? '#16a34a' : '#dc2626',
                    fontWeight: '700',
                    fontSize: '13px'
                  }}>
                    {getTimeRemaining(qr.validUntil)}
                  </span>
                </div>

                {/* Scan Count */}
                <div style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  marginBottom: '8px'
                }}>
                  👥 <strong>{qr.scannedCount}</strong> scans
                </div>

                {/* Valid Until */}
                <div style={{
                  fontSize: '11px',
                  color: '#9ca3af',
                  fontStyle: 'italic'
                }}>
                  Valid until {new Date(qr.validUntil).toLocaleTimeString()}
                </div>

                {/* Download Button */}
                {qrImages[qr.code] && (
                  <a
                    href={qrImages[qr.code]}
                    download={`${qr.type}_${qr.eventTitle}.png`}
                    style={{
                      display: 'block',
                      marginTop: '12px',
                      padding: '8px',
                      background: qr.type === 'CHECK_IN' ? '#16a34a' : '#dc2626',
                      color: 'white',
                      textAlign: 'center',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}
                  >
                    💾 Download
                  </a>
                )}
              </div>
            ))
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: '#9ca3af'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>⏰</div>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', marginBottom: '8px' }}>
                No Active QR Codes
              </p>
              <p style={{ fontSize: '12px', lineHeight: '1.6' }}>
                QR codes will appear here automatically during check-in and check-out windows
              </p>
            </div>
          )}
        </div>

        {/* Auto-refresh indicator */}
        <div style={{
          padding: '12px',
          borderTop: '1px solid #f3f4f6',
          background: '#f9fafb',
          borderRadius: '0 0 12px 12px'
        }}>
          <div style={{
            fontSize: '11px',
            color: '#6b7280',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              background: '#10b981',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'pulse 2s infinite'
            }}></span>
            Auto-refreshing every 30s
          </div>
        </div>
      </div>

      {/* Toggle Button (when sidebar is closed) */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          style={{
            position: 'fixed',
            right: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            padding: '16px 12px',
            borderRadius: '12px 0 0 12px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            fontSize: '14px',
            fontWeight: '600',
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            zIndex: 1000
          }}
        >
          📱 QR Codes ({activeQRCodes.length})
        </button>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default OrganizerDashboard;
