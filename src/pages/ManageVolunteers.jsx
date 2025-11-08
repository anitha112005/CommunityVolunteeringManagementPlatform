import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/dashboard.css';

const ManageVolunteers = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVolunteers: 0,
    pendingApprovals: 0,
    activeEvents: 0,
    attendanceRate: 0
  });
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrganizerData();
  }, []);

  const fetchOrganizerData = async () => {
    try {
      setLoading(true);
      
      // Fetch organizer's events with enriched data (includes counts)
      const eventsResponse = await api.get('/events/my-events');
      const eventsData = eventsResponse.events || [];
      setEvents(eventsData);

      // Calculate statistics across all events
      const totalVolunteers = eventsData.reduce((sum, event) => 
        sum + (event.registeredVolunteers || 0), 0
      );
      
      const pendingApprovals = eventsData.reduce((sum, event) => 
        sum + (event.pendingRegistrations || 0), 0
      );

      const activeEvents = eventsData.filter(event => 
        new Date(event.dateEnd) >= new Date()
      ).length;

      // Calculate overall attendance rate
      let totalRegistered = 0;
      let totalAttended = 0;
      
      eventsData.forEach(event => {
        totalRegistered += event.registeredVolunteers || 0;
        totalAttended += event.attendedVolunteers || 0;
      });

      const attendanceRate = totalRegistered > 0 ? 
        Math.round((totalAttended / totalRegistered) * 100) : 0;

      setStats({
        totalVolunteers,
        pendingApprovals,
        activeEvents,
        attendanceRate
      });

      // Auto-select first event if available
      if (eventsData.length > 0 && !selectedEvent) {
        handleEventSelect(eventsData[0]);
      }

    } catch (error) {
      console.error('Error fetching organizer data:', error);
      setMessage('❌ Failed to load organizer data');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleEventSelect = async (event) => {
    setSelectedEvent(event);
    setSearchTerm('');
    setStatusFilter('all');
    
    try {
      setLoading(true);
      // Fetch volunteers for selected event using new endpoint
      const volunteersResponse = await api.get(`/events/${event._id}/volunteers`);
      setVolunteers(volunteersResponse.volunteers || []);
    } catch (error) {
      console.error('Error fetching event volunteers:', error);
      setMessage('❌ Failed to load volunteers for this event');
      setVolunteers([]);
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (volunteerId) => {
    try {
      await api.put(`/events/${selectedEvent._id}/volunteers/${volunteerId}/approve`);
      
      setMessage('✅ Volunteer approved! They have been notified.');
      
      // Refresh volunteers list and stats
      await handleEventSelect(selectedEvent);
      await fetchOrganizerData();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error approving volunteer:', error);
      setMessage('❌ Failed to approve volunteer. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleReject = async (volunteerId) => {
    if (!confirm('Are you sure you want to reject this volunteer registration?')) {
      return;
    }
    
    try {
      await api.put(`/events/${selectedEvent._id}/volunteers/${volunteerId}/reject`);
      
      setMessage('Volunteer registration rejected.');
      
      // Refresh volunteers list and stats
      await handleEventSelect(selectedEvent);
      await fetchOrganizerData();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error rejecting volunteer:', error);
      setMessage('❌ Failed to reject volunteer. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleAttendance = async (volunteerId, attended) => {
    try {
      await api.put(`/events/${selectedEvent._id}/attendance/${volunteerId}`, {
        attended
      });
      
      const message = attended 
        ? '✅ Attendance marked! Hours logged and gamification points awarded.' 
        : 'Attendance unmarked successfully.';
      
      setMessage(message);
      
      // Refresh volunteers list
      await handleEventSelect(selectedEvent);
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating attendance:', error);
      setMessage('❌ Failed to update attendance. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'approved': return '#4caf50';
      case 'rejected': return '#f44336';
      case 'waitlisted': return '#2196f3';
      case 'cancelled': return '#9e9e9e';
      default: return '#666';
    }
  };

  // Filter volunteers based on search and status
  const filteredVolunteers = volunteers.filter(volunteer => {
    const matchesSearch = 
      volunteer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'pending' && volunteer.status === 'pending') ||
      (statusFilter === 'approved' && volunteer.status === 'approved') ||
      (statusFilter === 'attended' && volunteer.attended) ||
      (statusFilter === 'absent' && volunteer.status === 'approved' && !volunteer.attended);

    return matchesSearch && matchesStatus;
  });

  if (loading && events.length === 0) {
    return (
      <div className="dashboard">
        <h1 className="dashboard-title">Manage Volunteers</h1>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          ⏳ Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">👥 Manage Volunteers</h1>
        <p className="dashboard-subtitle">Review registrations, track attendance, and manage volunteers for your events</p>
      </div>

      {/* Statistics Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
        gap: '16px', 
        marginBottom: '24px' 
      }}>
        <div className="stat-card">
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>👥</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#16a085', marginBottom: '4px' }}>
            {stats.totalVolunteers}
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>Total Volunteers</div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>Across all events</div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#ff9800', marginBottom: '4px' }}>
            {stats.pendingApprovals}
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>Pending Approvals</div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>Awaiting your action</div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#2196f3', marginBottom: '4px' }}>
            {stats.activeEvents}
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>Active Events</div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>Currently ongoing</div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#4caf50', marginBottom: '4px' }}>
            {stats.attendanceRate}%
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>Attendance Rate</div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>Overall performance</div>
        </div>
      </div>

      {message && (
        <div className="dashboard-section" style={{ 
          backgroundColor: message.includes('✅') ? '#e8f5e9' : '#ffebee',
          borderLeft: `4px solid ${message.includes('✅') ? '#4caf50' : '#f44336'}`,
          marginBottom: '24px'
        }}>
          <div style={{ padding: '16px' }}>
            <p style={{ margin: 0, color: message.includes('✅') ? '#2e7d32' : '#c62828', fontWeight: 500 }}>
              {message}
            </p>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        {/* Events List */}
        <div className="dashboard-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', margin: 0 }}>My Events</h2>
            <span style={{ 
              backgroundColor: '#16a085', 
              color: 'white', 
              padding: '4px 10px', 
              borderRadius: '12px', 
              fontSize: '13px', 
              fontWeight: '600' 
            }}>
              {events.length}
            </span>
          </div>
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
              <p style={{ fontSize: '14px', marginBottom: '16px' }}>No events created yet</p>
              <Link to="/create-event" style={{
                display: 'inline-block',
                padding: '10px 20px',
                backgroundColor: '#16a085',
                color: 'white',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                ➕ Create Your First Event
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {events.map(event => (
                <button
                  key={event._id}
                  onClick={() => handleEventSelect(event)}
                  style={{
                    padding: '14px',
                    textAlign: 'left',
                    border: selectedEvent?._id === event._id ? '2px solid #16a085' : '1px solid #e5e5e5',
                    borderRadius: '10px',
                    backgroundColor: selectedEvent?._id === event._id ? '#e8f5f0' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                    <div style={{ fontWeight: '600', fontSize: '14px', flex: 1, paddingRight: '8px' }}>
                      {event.title}
                    </div>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '10px',
                      fontWeight: '600',
                      backgroundColor: new Date(event.dateEnd) >= new Date() ? '#4caf5020' : '#9e9e9e20',
                      color: new Date(event.dateEnd) >= new Date() ? '#4caf50' : '#9e9e9e'
                    }}>
                      {new Date(event.dateEnd) >= new Date() ? 'ACTIVE' : 'COMPLETED'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                    📅 {new Date(event.dateStart).toLocaleDateString()}
                  </div>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: '6px',
                    fontSize: '11px'
                  }}>
                    <div style={{ textAlign: 'center', padding: '6px', backgroundColor: '#f5f5f5', borderRadius: '6px' }}>
                      <div style={{ fontWeight: '700', color: '#16a085' }}>{event.registeredVolunteers || 0}</div>
                      <div style={{ color: '#999' }}>Registered</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '6px', backgroundColor: '#f5f5f5', borderRadius: '6px' }}>
                      <div style={{ fontWeight: '700', color: '#4caf50' }}>{event.attendedVolunteers || 0}</div>
                      <div style={{ color: '#999' }}>Attended</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '6px', backgroundColor: '#fff3e0', borderRadius: '6px' }}>
                      <div style={{ fontWeight: '700', color: '#ff9800' }}>{event.pendingRegistrations || 0}</div>
                      <div style={{ color: '#999' }}>Pending</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Volunteers Main Content */}
        <div className="dashboard-section">
          {!selectedEvent ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#666' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>📋</div>
              <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>Select an Event</h3>
              <p style={{ fontSize: '14px' }}>Choose an event from the sidebar to view and manage volunteers</p>
            </div>
          ) : loading ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              ⏳ Loading volunteers...
            </div>
          ) : (
            <div>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '20px', margin: 0 }}>
                    {selectedEvent.title}
                  </h2>
                  <div style={{ fontSize: '13px', color: '#666' }}>
                    📅 {new Date(selectedEvent.dateStart).toLocaleDateString()} • 
                    📍 {selectedEvent.location}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder="🔍 Search volunteers by name, email, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                      padding: '10px 14px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      cursor: 'pointer',
                      minWidth: '180px'
                    }}
                  >
                    <option value="all">All ({volunteers.length})</option>
                    <option value="pending">Pending ({volunteers.filter(v => v.status === 'pending').length})</option>
                    <option value="approved">Approved ({volunteers.filter(v => v.status === 'approved').length})</option>
                    <option value="attended">Attended ({volunteers.filter(v => v.attended).length})</option>
                    <option value="absent">Absent ({volunteers.filter(v => v.status === 'approved' && !v.attended).length})</option>
                  </select>
                </div>
              </div>

              {filteredVolunteers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: '#666' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                    {searchTerm || statusFilter !== 'all' ? '🔍' : '👥'}
                  </div>
                  <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>No Volunteers Found</h3>
                  <p style={{ fontSize: '14px' }}>
                    {searchTerm || statusFilter !== 'all' 
                      ? 'Try adjusting your search filters' 
                      : 'No volunteers have registered for this event yet'
                    }
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {filteredVolunteers.map(volunteer => (
                    <div
                      key={volunteer._id}
                      style={{
                        padding: '16px',
                        border: '1px solid #e5e5e5',
                        borderRadius: '10px',
                        backgroundColor: 'white'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                            {volunteer.name || 'Unknown User'}
                          </div>
                          <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                            {volunteer.email}
                          </div>
                          {volunteer.registrationNumber && (
                            <div style={{ fontSize: '12px', color: '#999' }}>
                              ID: {volunteer.registrationNumber}
                            </div>
                          )}
                          
                          {volunteer.attended && volunteer.hoursContributed > 0 && (
                            <div style={{
                              marginTop: '10px',
                              padding: '10px',
                              background: '#e8f5e9',
                              borderRadius: '8px',
                              borderLeft: '4px solid #4caf50'
                            }}>
                              <div style={{ fontSize: '13px', fontWeight: '600', color: '#2e7d32', marginBottom: '4px' }}>
                                ✅ Attendance Confirmed
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                ⏱️ Hours Logged: <strong>{volunteer.hoursContributed.toFixed(2)} hours</strong>
                              </div>
                              {volunteer.checkedInAt && (
                                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                                  Check-in: {new Date(volunteer.checkedInAt).toLocaleString()}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          backgroundColor: getStatusColor(volunteer.status) + '20',
                          color: getStatusColor(volunteer.status)
                        }}>
                          {volunteer.attended ? '✅ ATTENDED' : volunteer.status.toUpperCase()}
                        </span>
                      </div>

                      {volunteer.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                          <button
                            onClick={() => handleApprove(volunteer._id)}
                            style={{
                              padding: '10px 18px',
                              backgroundColor: '#4caf50',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            ✅ Approve
                          </button>
                          <button
                            onClick={() => handleReject(volunteer._id)}
                            style={{
                              padding: '10px 18px',
                              backgroundColor: '#f44336',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            ❌ Reject
                          </button>
                        </div>
                      )}

                      {volunteer.status === 'approved' && new Date(selectedEvent.dateEnd) <= new Date() && (
                        <div style={{ marginTop: '12px' }}>
                          <label style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px',
                            cursor: 'pointer',
                            padding: '10px',
                            backgroundColor: volunteer.attended ? '#e8f5e9' : '#f5f5f5',
                            borderRadius: '8px',
                            border: `2px solid ${volunteer.attended ? '#4caf50' : '#e5e5e5'}`
                          }}>
                            <input
                              type="checkbox"
                              checked={volunteer.attended || false}
                              onChange={(e) => handleAttendance(volunteer._id, e.target.checked)}
                              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            <span style={{ fontSize: '14px', fontWeight: '600', color: volunteer.attended ? '#2e7d32' : '#666' }}>
                              {volunteer.attended ? '✅ Attended (hours recorded)' : 'Mark as Attended'}
                            </span>
                          </label>
                        </div>
                      )}

                      {volunteer.status === 'approved' && new Date(selectedEvent.dateEnd) > new Date() && (
                        <div style={{ 
                          marginTop: '12px', 
                          padding: '10px', 
                          backgroundColor: '#fff3e0', 
                          borderRadius: '8px',
                          fontSize: '13px',
                          color: '#e65100'
                        }}>
                          ⏳ Event not completed yet. Attendance marking will be available after the event ends.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Event Summary */}
              {volunteers.length > 0 && (
                <div style={{
                  marginTop: '24px',
                  padding: '20px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '10px',
                  border: '1px solid #e5e5e5'
                }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>📊 Event Summary</h3>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
                    gap: '12px' 
                  }}>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#16a085' }}>{volunteers.length}</div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Total Registrations</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#4caf50' }}>
                        {volunteers.filter(v => v.status === 'approved').length}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Approved</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#ff9800' }}>
                        {volunteers.filter(v => v.status === 'pending').length}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Pending</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#2196f3' }}>
                        {volunteers.filter(v => v.attended).length}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Attended</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#9c27b0' }}>
                        {volunteers.filter(v => v.status === 'approved').length > 0 
                          ? Math.round((volunteers.filter(v => v.attended).length / volunteers.filter(v => v.status === 'approved').length) * 100)
                          : 0
                        }%
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Attendance Rate</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#f44336' }}>
                        {volunteers.reduce((sum, v) => sum + (v.hoursContributed || 0), 0).toFixed(1)}h
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Total Hours</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageVolunteers;

// When volunteer registers:
// 1. Creates Registration record (status: 'pending')
// 2. Calls createRegistrationNotification(volunteerId, eventId, organizerId)
// 3. Notification sent to Organizer with content:
//    "📥 New Volunteer Registration: [Volunteer Name] has registered 
//     for your event [Event Title]."

// When organizer approves:
/*
1. Updates Registration status to 'approved'
2. Increments event.registeredCount
3. Calls createApprovalNotification(volunteerId, eventId, organizerId, registrationId)
4. Notification sent to Volunteer with content:
   "🎉 Registration Approved! You have been approved by [Organizer Name/NGO] 
    for the event [Event Title]."
*/

// When organizer rejects:
/*
1. Updates Registration status to 'rejected'
2. Calls createRejectionNotification(volunteerId, eventId, organizerId, registrationId)
3. Notification sent to Volunteer with content:
   "❌ Your registration for [Event Title] has been declined by [Organizer Name]."
*/
