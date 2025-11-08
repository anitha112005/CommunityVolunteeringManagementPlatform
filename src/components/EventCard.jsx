import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function EventCard({ event, onRegisterSuccess }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRegister = async () => {
    if (!user) {
      setMessage('Please login to register');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await api.registerForEvent(event._id);
      setMessage('✅ ' + response.message);
      if (onRegisterSuccess) onRegisterSuccess();
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('❌ ' + (err.error || err.message || 'Registration failed'));
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="card event-card">
      <div className="card-header">
        <h3>{event.title}</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {/* Event Type Badge */}
          <span style={{
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            background: event.eventType === 'Skilled Event' 
              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
              : '#10b981',
            color: 'white',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {event.eventType === 'Skilled Event' ? '🎯' : '🎉'} {event.eventType || 'Regular Event'}
          </span>
          {/* Category Badge */}
          <span className="chip">{event.category}</span>
        </div>
      </div>
      <p className="muted">
        📅 {formatDate(event.dateStart)} • 📍 {event.location}
      </p>
      <p className="card-body">
        {event.description?.substring(0, 120)}
        {event.description?.length > 120 ? '...' : ''}
      </p>

      {message && (
        <div style={{ 
          padding: '8px 12px', 
          margin: '8px 0',
          borderRadius: '4px',
          fontSize: '13px',
          backgroundColor: message.includes('✅') ? '#e8f5e9' : '#ffebee',
          color: message.includes('✅') ? '#2e7d32' : '#c62828'
        }}>
          {message}
        </div>
      )}

      <div className="card-footer">
        <div className="meta">
          <small>👥 Capacity: {event.capacity}</small>
          <small>✅ Registered: {event.registeredCount || 0}</small>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {/* Only show Register button for Volunteers, not for Organizers or NGOs */}
          {user?.role === 'Volunteer' && (
            <button 
              className="btn primary small" 
              onClick={handleRegister}
              disabled={loading || event.registeredCount >= event.capacity}
            >
              {loading ? '⏳' : event.registeredCount >= event.capacity ? '🔒 Full' : 'Register'}
            </button>
          )}
          {/* Show Details button for all roles */}
          <button 
            className="btn ghost small"
            onClick={() => navigate(`/events/${event._id}`)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  )
}
