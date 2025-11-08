import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/organizer-assigned-events.css';

const OrganizerAssignedEvents = () => {
  const { token } = useAuth();
  const [events, setEvents] = useState({
    all: [],
    pending: [],
    accepted: [],
    rejected: [],
    completed: []
  });
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [respondingTo, setRespondingTo] = useState(null);

  useEffect(() => {
    fetchAssignedEvents();
  }, []);

  const fetchAssignedEvents = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/organizer/assigned-events', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setEvents(data.data);
        setCounts(data.data.counts);
      }
    } catch (error) {
      console.error('Error fetching assigned events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (eventId, response, reason) => {
    try {
      const res = await fetch(`http://localhost:4000/api/organizer/events/${eventId}/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ response, reason })
      });
      const data = await res.json();
      if (data.success) {
        // Refresh events
        fetchAssignedEvents();
        setRespondingTo(null);
      } else {
        alert(data.message || 'Failed to respond to assignment');
      }
    } catch (error) {
      console.error('Error responding to assignment:', error);
      alert('Error responding to assignment');
    }
  };

  const EventCard = ({ event }) => {
    const [showReasonInput, setShowReasonInput] = useState(false);
    const [reason, setReason] = useState('');

    const getStatusBadge = (status) => {
      const badges = {
        pending: { class: 'status-pending', text: 'Pending Response' },
        accepted: { class: 'status-accepted', text: 'Accepted' },
        rejected: { class: 'status-rejected', text: 'Rejected' },
        completed: { class: 'status-completed', text: 'Completed' }
      };
      const badge = badges[status] || badges.pending;
      return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
    };

    return (
      <div className="event-assignment-card">
        <div className="event-header">
          <div>
            <h3>{event.eventName}</h3>
            <p className="event-organizer">
              Assigned by: {event.createdBy?.name || 'Unknown'} 
              {event.createdBy?.organizationName && ` (${event.createdBy.organizationName})`}
            </p>
          </div>
          {getStatusBadge(event.assignmentStatus)}
        </div>

        <div className="event-details">
          <div className="detail-row">
            <span className="detail-label">📅 Date:</span>
            <span>{new Date(event.eventDate).toLocaleDateString()}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">📍 Location:</span>
            <span>{event.assignedLocation || event.location}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">👥 Volunteers:</span>
            <span>{event.assignedVolunteers || event.capacity} volunteers</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">⏰ Assigned:</span>
            <span>{new Date(event.assignedAt).toLocaleString()}</span>
          </div>
        </div>

        {event.specificResponsibilities && event.specificResponsibilities.length > 0 && (
          <div className="responsibilities">
            <h4>Your Responsibilities:</h4>
            <ul>
              {event.specificResponsibilities.map((resp, idx) => (
                <li key={idx}>{resp}</li>
              ))}
            </ul>
          </div>
        )}

        {event.assignmentNotes && (
          <div className="assignment-notes">
            <h4>Notes:</h4>
            <p>{event.assignmentNotes}</p>
          </div>
        )}

        {event.assignmentStatus === 'pending' && (
          <div className="action-buttons">
            {!showReasonInput ? (
              <>
                <button 
                  className="btn-accept"
                  onClick={() => handleRespond(event._id, 'accept', '')}
                >
                  ✓ Accept Assignment
                </button>
                <button 
                  className="btn-reject"
                  onClick={() => setShowReasonInput(true)}
                >
                  ✗ Reject
                </button>
              </>
            ) : (
              <div className="reason-input-container">
                <textarea
                  placeholder="Reason for rejection (optional)..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                />
                <div className="reason-buttons">
                  <button 
                    className="btn-reject"
                    onClick={() => handleRespond(event._id, 'reject', reason)}
                  >
                    Confirm Rejection
                  </button>
                  <button 
                    className="btn-cancel"
                    onClick={() => {
                      setShowReasonInput(false);
                      setReason('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {event.assignmentStatus === 'accepted' && (
          <div className="event-actions">
            <button className="btn-view-details">View Full Details</button>
            <button className="btn-manage-volunteers">Manage Volunteers</button>
          </div>
        )}

        {event.respondedAt && (
          <div className="response-time">
            Responded: {new Date(event.respondedAt).toLocaleString()}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return <div className="loading">Loading assigned events...</div>;
  }

  return (
    <div className="organizer-assigned-events">
      <div className="page-header">
        <h1>My Assigned Events</h1>
        <p>Events assigned to you by NGOs</p>
      </div>

      <div className="stats-cards">
        <div className="stat-card stat-total">
          <h3>{counts.total || 0}</h3>
          <p>Total Assignments</p>
        </div>
        <div className="stat-card stat-pending">
          <h3>{counts.pending || 0}</h3>
          <p>Pending Response</p>
        </div>
        <div className="stat-card stat-accepted">
          <h3>{counts.accepted || 0}</h3>
          <p>Accepted</p>
        </div>
        <div className="stat-card stat-completed">
          <h3>{counts.completed || 0}</h3>
          <p>Completed</p>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'pending' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('pending')}
        >
          Pending ({counts.pending || 0})
        </button>
        <button 
          className={activeTab === 'accepted' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('accepted')}
        >
          Accepted ({counts.accepted || 0})
        </button>
        <button 
          className={activeTab === 'all' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('all')}
        >
          All ({counts.total || 0})
        </button>
        <button 
          className={activeTab === 'rejected' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('rejected')}
        >
          Rejected ({counts.rejected || 0})
        </button>
        <button 
          className={activeTab === 'completed' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('completed')}
        >
          Completed ({counts.completed || 0})
        </button>
      </div>

      <div className="events-list">
        {events[activeTab] && events[activeTab].length > 0 ? (
          events[activeTab].map(event => (
            <EventCard key={event._id} event={event} />
          ))
        ) : (
          <div className="no-events">
            <p>No {activeTab} assignments found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizerAssignedEvents;
