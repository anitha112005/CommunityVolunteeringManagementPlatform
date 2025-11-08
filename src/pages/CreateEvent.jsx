import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/dashboard.css';

const CreateEvent = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showOrganizerSection, setShowOrganizerSection] = useState(false);
  const [loadingOrganizers, setLoadingOrganizers] = useState(false);
  const [selectedOrganizer, setSelectedOrganizer] = useState(null); // Single organizer
  const [allOrganizers, setAllOrganizers] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'Regular Event',
    location: '',
    address: '',
    dateStart: '',
    timeStart: '',
    dateEnd: '',
    timeEnd: '',
    capacity: '',
    category: 'Community Service',
    requiredSkills: '',
    tags: ''
  });

  // Load all organizers
  const loadAllOrganizers = async () => {
    const authToken = localStorage.getItem('cvmp_token');
    if (!authToken) {
      setError('Please login to view organizers');
      return;
    }
    
    setLoadingOrganizers(true);
    try {
      const response = await fetch('http://localhost:4000/api/ngo/organizers', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      const data = await response.json();
      console.log(`✅ Loaded ${data.organizers?.length || 0} organizers`);
      setAllOrganizers(data.organizers || []);
      setShowOrganizerSection(true);
    } catch (error) {
      console.error('Error loading organizers:', error);
      setError('Failed to load organizers');
    } finally {
      setLoadingOrganizers(false);
    }
  };

  // Handle organizer selection from dropdown
  const handleOrganizerSelect = (e) => {
    const organizerId = e.target.value;
    if (!organizerId) {
      setSelectedOrganizer(null);
      return;
    }
    
    const organizer = allOrganizers.find(org => org._id === organizerId);
    if (organizer) {
      setSelectedOrganizer({
        organizerId: organizer._id,
        name: organizer.name || organizer.organizationName,
        organizationName: organizer.organizationName,
        username: organizer.username || organizer.displayUsername,
        email: organizer.email
      });
      console.log(`✅ Selected organizer: ${organizer.username || organizer.name}`);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // Validate required fields
      if (!formData.title || !formData.location || !formData.dateStart || !formData.capacity) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // Check if organizer is selected
      if (!selectedOrganizer) {
        setError('Please select an organizer for this event');
        setLoading(false);
        return;
      }

      // Combine date and time
      const dateStartISO = new Date(`${formData.dateStart}T${formData.timeStart || '09:00'}`).toISOString();
      const dateEndISO = new Date(`${formData.dateEnd || formData.dateStart}T${formData.timeEnd || '17:00'}`).toISOString();

      // Prepare event data
      const eventData = {
        title: formData.title,
        description: formData.description || 'Event description coming soon',
        eventType: formData.eventType,
        location: formData.location,
        address: formData.address || formData.location,
        dateStart: dateStartISO,
        dateEnd: dateEndISO,
        capacity: parseInt(formData.capacity),
        category: formData.category,
        requiredSkills: formData.requiredSkills ? formData.requiredSkills.split(',').map(s => s.trim()) : [],
        tags: formData.tags ? formData.tags.split(',').map(s => s.trim()) : [],
        status: 'Draft' // NGO creates as Draft, organizer publishes it
      };

      const response = await api.createEvent(eventData);
      
      // Assign the selected organizer
      if (selectedOrganizer && response._id) {
        const authToken = localStorage.getItem('cvmp_token');
        try {
          const assignResponse = await fetch(`http://localhost:4000/api/ngo/events/${response._id}/assign`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
              organizers: [selectedOrganizer], // Send as array with single organizer
              assignmentType: 'manual',
              visibleToAllOrganizers: false // Only selected organizer can see it
            })
          });
          
          const assignData = await assignResponse.json();
          if (assignData.success) {
            setMessage(`✅ Event created and assigned to @${selectedOrganizer.username}! They will receive a notification.`);
          } else {
            setMessage('✅ Event created, but failed to assign organizer. You can assign them later.');
          }
        } catch (assignError) {
          console.error('Error assigning organizer:', assignError);
          setMessage('✅ Event created, but failed to assign organizer. You can assign them later.');
        }
      } else {
        setMessage('✅ Event created successfully!');
      }
      
      // Redirect to events page after 2 seconds
      setTimeout(() => {
        navigate('/events');
      }, 2000);

    } catch (err) {
      setError('❌ Failed to create event: ' + (err.error || err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Create New Event</h1>
        <p className="dashboard-subtitle">Fill in the details to create a volunteer event</p>
      </div>

      {message && (
        <div style={{
          padding: '16px',
          background: '#d4edda',
          color: '#155724',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #c3e6cb',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {message}
        </div>
      )}

      {error && (
        <div style={{
          padding: '16px',
          background: '#f8d7da',
          color: '#721c24',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {error}
        </div>
      )}

      <div className="dashboard-content">
        <form onSubmit={handleSubmit}>
          {/* Basic Event Information */}
          <div style={{ marginBottom: '24px', padding: '20px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginTop: 0, color: '#2c3e50' }}>📝 Event Details</h3>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Event Title <span style={{color: 'red'}}>*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g., Beach Cleanup Drive 2025"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your event..."
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  Category <span style={{color: 'red'}}>*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                >
                  <option value="Community Service">Community Service</option>
                  <option value="Education">Education</option>
                  <option value="Health">Health</option>
                  <option value="Environment">Environment</option>
                  <option value="Disaster Relief">Disaster Relief</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  Event Type
                </label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                >
                  <option value="Regular Event">Regular Event</option>
                  <option value="Skilled Event">Skilled Event</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Location <span style={{color: 'red'}}>*</span>
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g., Chennai, Tamil Nadu"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Full address (optional)"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  Start Date <span style={{color: 'red'}}>*</span>
                </label>
                <input
                  type="date"
                  name="dateStart"
                  value={formData.dateStart}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  Start Time
                </label>
                <input
                  type="time"
                  name="timeStart"
                  value={formData.timeStart}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  End Date
                </label>
                <input
                  type="date"
                  name="dateEnd"
                  value={formData.dateEnd}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                  End Time
                </label>
                <input
                  type="time"
                  name="timeEnd"
                  value={formData.timeEnd}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px'
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Volunteer Capacity <span style={{color: 'red'}}>*</span>
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                required
                min="1"
                placeholder="e.g., 50"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                name="requiredSkills"
                value={formData.requiredSkills}
                onChange={handleChange}
                placeholder="e.g., Communication, Teamwork, Photography"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="e.g., volunteer, community, environment"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid #dee2e6',
                  borderRadius: '8px'
                }}
              />
            </div>
          </div>

          {/* Assign ONE Organizer - SIMPLIFIED */}
          <div style={{
            marginBottom: '24px',
            padding: '24px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e8f4f8 100%)',
            borderRadius: '12px',
            border: '3px solid #667eea'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '8px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{fontSize: '28px'}}>👤</span> Assign ONE Organizer
            </h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', lineHeight: '1.6' }}>
              ⚠️ <strong>Important:</strong> Select ONE organizer who will receive this opportunity, get a notification, and manage the event for volunteers.
            </p>

            {!showOrganizerSection ? (
              <button
                type="button"
                onClick={loadAllOrganizers}
                disabled={loadingOrganizers}
                style={{
                  padding: '14px 28px',
                  backgroundColor: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: loadingOrganizers ? 'not-allowed' : 'pointer',
                  opacity: loadingOrganizers ? 0.6 : 1,
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  transition: 'all 0.2s'
                }}
              >
                {loadingOrganizers ? '⏳ Loading Organizers...' : '📋 Load All Organizers'}
              </button>
            ) : (
              <div>
                {/* Organizer Dropdown */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '10px', 
                    fontWeight: '700',
                    color: '#2c3e50',
                    fontSize: '15px'
                  }}>
                    🎯 Select ONE Organizer <span style={{color: '#e74c3c', fontSize: '16px'}}>*</span>
                  </label>
                  <select
                    value={selectedOrganizer?.organizerId || ''}
                    onChange={handleOrganizerSelect}
                    style={{
                      width: '100%',
                      padding: '14px',
                      fontSize: '15px',
                      border: '2px solid #667eea',
                      borderRadius: '10px',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    <option value="">-- Select an Organizer --</option>
                    {allOrganizers.map((org) => (
                      <option key={org._id} value={org._id}>
                        @{org.displayUsername || org.username} - {org.displayName || org.organizationName || org.name}
                      </option>
                    ))}
                  </select>
                  
                  <p style={{ 
                    fontSize: '13px', 
                    color: '#64748b', 
                    marginTop: '10px',
                    fontStyle: 'italic',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <span style={{fontSize: '16px'}}>ℹ️</span> Total <strong>{allOrganizers.length}</strong> organizers available. Scroll down to see all names.
                  </p>
                </div>

                {/* Selected Organizer Display */}
                {selectedOrganizer && (
                  <div style={{ 
                    padding: '20px', 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '12px',
                    color: 'white',
                    boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ 
                        width: '56px', 
                        height: '56px', 
                        borderRadius: '50%', 
                        background: 'rgba(255,255,255,0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '28px',
                        border: '3px solid rgba(255,255,255,0.3)'
                      }}>
                        👤
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '6px' }}>
                          ✅ Selected: {selectedOrganizer.name}
                        </div>
                        <div style={{ fontSize: '14px', opacity: 0.95, fontFamily: 'monospace', background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '6px', display: 'inline-block' }}>
                          @{selectedOrganizer.username}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrganizer(null)}
                        style={{
                          background: 'rgba(255,255,255,0.25)',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '10px 20px',
                          cursor: 'pointer',
                          color: 'white',
                          fontWeight: '700',
                          fontSize: '14px',
                          transition: 'all 0.2s'
                        }}
                      >
                        ✕ Remove
                      </button>
                    </div>
                    <div style={{ 
                      marginTop: '16px', 
                      padding: '14px', 
                      background: 'rgba(255,255,255,0.2)',
                      borderRadius: '10px',
                      fontSize: '14px',
                      lineHeight: '1.6',
                      border: '1px solid rgba(255,255,255,0.3)'
                    }}>
                      📬 <strong>@{selectedOrganizer.username}</strong> will receive an instant notification about this assignment. They can then review the opportunity and publish it to volunteers on the platform.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="submit"
              disabled={loading || !selectedOrganizer}
              style={{
                padding: '16px 40px',
                backgroundColor: selectedOrganizer ? '#16a085' : '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: (loading || !selectedOrganizer) ? 'not-allowed' : 'pointer',
                opacity: (loading || !selectedOrganizer) ? 0.6 : 1,
                transition: 'all 0.2s',
                boxShadow: selectedOrganizer ? '0 4px 12px rgba(22, 160, 133, 0.3)' : 'none'
              }}
            >
              {loading ? '⏳ Creating Event...' : selectedOrganizer ? '✅ Create Event & Assign' : '⚠️ Select Organizer First'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/events')}
              style={{
                padding: '16px 40px',
                backgroundColor: '#f8f9fa',
                color: '#495057',
                border: '2px solid #dee2e6',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
