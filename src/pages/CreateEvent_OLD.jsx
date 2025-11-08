import React, { useState } from 'react';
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
  const [organizerSuggestions, setOrganizerSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selectedOrganizer, setSelectedOrganizer] = useState(null); // Changed to single organizer
  const [allOrganizers, setAllOrganizers] = useState([]);
  const [showAllOrganizers, setShowAllOrganizers] = useState(false);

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Get smart organizer suggestions
  const getOrganizerSuggestions = async () => {
    setLoadingSuggestions(true);
    setError('');
    
    const authToken = localStorage.getItem('cvmp_token');
    if (!authToken) {
      setError('Please login to get organizer recommendations');
      setLoadingSuggestions(false);
      return;
    }
    
    try {
      const eventData = {
        expertise: formData.category === 'Education' ? 'Education' :
                   formData.category === 'Health' ? 'Healthcare' :
                   formData.category === 'Environment' ? 'Environment' :
                   formData.category === 'Community Service' ? 'Community Service' : 'Other',
        requiredSkills: formData.requiredSkills ? formData.requiredSkills.split(',').map(s => s.trim()) : [],
        location: formData.location,
        estimatedVolunteers: parseInt(formData.capacity) || 0
      };

      const response = await fetch('http://localhost:4000/api/ngo/suggest-organizers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ eventData })
      });

      const data = await response.json();
      if (data.success) {
        // Set top suggestions for recommendation section
        setOrganizerSuggestions(data.suggestions || []);
        // Also set all organizers from the response (includes all 25 organizers sorted by score)
        setAllOrganizers(data.allOrganizers || []);
        setShowOrganizerSection(true);
        console.log(`✅ Loaded ${data.suggestions?.length || 0} top suggestions and ${data.allOrganizers?.length || 0} total organizers`);
      } else {
        setError(data.error || 'Failed to get organizer suggestions');
      }
    } catch (error) {
      console.error('Error getting organizer suggestions:', error);
      setError('Failed to get organizer suggestions. Showing all organizers.');
      // Fallback: load all organizers
      await loadAllOrganizers();
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Load all organizers immediately
  const loadAllOrganizers = async () => {
    const authToken = localStorage.getItem('cvmp_token');
    if (!authToken) {
      setError('Please login to view organizers');
      return;
    }
    
    setLoadingSuggestions(true);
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
      setLoadingSuggestions(false);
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
        status: 'Published'
      };

      const response = await api.createEvent(eventData);
      
      // If organizer is selected, assign them and send notification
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
            setMessage(`✅ Event created and assigned to ${selectedOrganizer.username}! They will receive a notification.`);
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
        <div className="dashboard-section" style={{ 
          backgroundColor: '#e8f5e9',
          borderLeft: '4px solid #4caf50',
          marginBottom: '24px'
        }}>
          <div style={{ padding: '16px' }}>
            <p style={{ margin: 0, color: '#2e7d32', fontWeight: 500 }}>{message}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="dashboard-section" style={{ 
          backgroundColor: '#ffebee',
          borderLeft: '4px solid #f44336',
          marginBottom: '24px'
        }}>
          <div style={{ padding: '16px' }}>
            <p style={{ margin: 0, color: '#c62828', fontWeight: 500 }}>{error}</p>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: '24px' }}>
            {/* Event Name */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Event Name *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g., Beach Cleanup Drive"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Event Type - NEW */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Event Type *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, eventType: 'Regular Event' })}
                  style={{
                    padding: '16px',
                    border: formData.eventType === 'Regular Event' ? '2px solid #667eea' : '2px solid #e5e5e5',
                    borderRadius: '10px',
                    background: formData.eventType === 'Regular Event' ? '#f0f4ff' : 'white',
                    cursor: 'pointer',
                    textAlign: 'center',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'all 0.2s',
                    color: formData.eventType === 'Regular Event' ? '#667eea' : '#6b7280'
                  }}
                >
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>🎉</div>
                  <div>Regular Event</div>
                  <div style={{ fontSize: '12px', fontWeight: '400', marginTop: '4px', opacity: 0.8 }}>
                    General volunteer opportunities
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, eventType: 'Skilled Event' })}
                  style={{
                    padding: '16px',
                    border: formData.eventType === 'Skilled Event' ? '2px solid #667eea' : '2px solid #e5e5e5',
                    borderRadius: '10px',
                    background: formData.eventType === 'Skilled Event' ? '#f0f4ff' : 'white',
                    cursor: 'pointer',
                    textAlign: 'center',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'all 0.2s',
                    color: formData.eventType === 'Skilled Event' ? '#667eea' : '#6b7280'
                  }}
                >
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>🎯</div>
                  <div>Skilled Event</div>
                  <div style={{ fontSize: '12px', fontWeight: '400', marginTop: '4px', opacity: 0.8 }}>
                    Requires specific skills/expertise
                  </div>
                </button>
              </div>
              <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', fontStyle: 'italic' }}>
                {formData.eventType === 'Skilled Event' 
                  ? '💡 Tip: Don\'t forget to specify required skills below'
                  : '📝 This event is open to all volunteers'}
              </p>
            </div>

            {/* Description */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe your event..."
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Location */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Place/Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g., Beach Road, Guntur"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Full Address */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Full Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Complete address with pincode"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Date and Time Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  Start Date *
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
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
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
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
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
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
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
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>

            {/* Number of Volunteers */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Number of Volunteers Required *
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
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Category */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              >
                <option value="Community Service">Community Service</option>
                <option value="Environment">Environment</option>
                <option value="Education">Education</option>
                <option value="Health">Health</option>
                <option value="Clean-up">Clean-up</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Required Skills */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                name="requiredSkills"
                value={formData.requiredSkills}
                onChange={handleChange}
                placeholder="e.g., First Aid, Teaching, Communication"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Tags */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="e.g., environment, beach, cleanup"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Organizer Assignment Section */}
            <div style={{ 
              marginTop: '24px', 
              padding: '20px', 
              background: '#f8f9fa', 
              borderRadius: '12px',
              border: '2px dashed #dee2e6'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: '12px', color: '#2c3e50' }}>
                👥 Assign Organizers (Optional)
              </h3>
              <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
                Get AI-powered recommendations based on expertise, skills, and location
              </p>

              {!showOrganizerSection ? (
                <button
                  type="button"
                  onClick={getOrganizerSuggestions}
                  disabled={!formData.category || !formData.location || loadingSuggestions}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: (!formData.category || !formData.location || loadingSuggestions) ? 'not-allowed' : 'pointer',
                    opacity: (!formData.category || !formData.location || loadingSuggestions) ? 0.5 : 1
                  }}
                >
                  {loadingSuggestions ? '🔍 Finding Best Matches...' : '🎯 Get Organizer Recommendations'}
                </button>
              ) : (
                <div>
                  {/* Smart Suggestions */}
                  {organizerSuggestions.length > 0 && (
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        ⭐ Top Recommendations
                        <span style={{ fontSize: '12px', background: '#667eea', color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
                          {organizerSuggestions.length} matches
                        </span>
                      </h4>
                      <div style={{ display: 'grid', gap: '12px' }}>
                        {organizerSuggestions.map((org) => {
                          const isSelected = selectedOrganizers.some(o => o.organizerId === org._id);
                          return (
                            <div
                              key={`suggestion-${org._id}`}
                              onClick={() => toggleOrganizerSelection(org)}
                              style={{
                                padding: '16px',
                                background: isSelected ? '#e8f4f8' : 'white',
                                border: isSelected ? '2px solid #667eea' : '2px solid #e5e5e5',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => {}}
                                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <h4 style={{ margin: 0, fontSize: '16px', color: '#2c3e50' }}>
                                      {org.displayName || org.organizationName || org.name}
                                    </h4>
                                  </div>
                                  
                                  {/* Display Username */}
                                  {org.displayUsername && (
                                    <div style={{ marginBottom: '8px' }}>
                                      <span style={{ 
                                        fontSize: '13px', 
                                        color: '#64748b',
                                        fontFamily: 'monospace',
                                        background: '#f1f5f9',
                                        padding: '3px 8px',
                                        borderRadius: '6px'
                                      }}>
                                        👤 {org.displayUsername}
                                      </span>
                                    </div>
                                  )}
                                  
                                  {org.specialization && org.specialization !== 'General' && (
                                    <div style={{ marginBottom: '8px' }}>
                                      <span style={{ 
                                        fontSize: '12px', 
                                        background: '#667eea', 
                                        color: 'white', 
                                        padding: '3px 10px', 
                                        borderRadius: '12px',
                                        fontWeight: '500'
                                      }}>
                                        🎯 {org.specialization}
                                      </span>
                                    </div>
                                  )}
                                  
                                  <div style={{ display: 'flex', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                    {org.expertise && (
                                      <span style={{ 
                                        fontSize: '12px', 
                                        background: '#e8f5e9', 
                                        color: '#2e7d32', 
                                        padding: '4px 10px', 
                                        borderRadius: '12px',
                                        fontWeight: '500'
                                      }}>
                                        🎓 {org.expertise}
                                      </span>
                                    )}
                                    {org.performance && (
                                      <span style={{ 
                                        fontSize: '12px', 
                                        background: '#fff3e0', 
                                        color: '#e65100', 
                                        padding: '4px 10px', 
                                        borderRadius: '12px',
                                        fontWeight: '500'
                                      }}>
                                        ⭐ {org.performance}% Performance
                                      </span>
                                    )}
                                    {org.availableCapacity > 0 && (
                                      <span style={{ 
                                        fontSize: '12px', 
                                        background: '#e3f2fd', 
                                        color: '#1565c0', 
                                        padding: '4px 10px', 
                                        borderRadius: '12px',
                                        fontWeight: '500'
                                      }}>
                                        📊 {org.availableCapacity} slots available
                                      </span>
                                    )}
                                  </div>

                                  {org.matchReasons && org.matchReasons.length > 0 && (
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                                      {org.matchReasons.map((reason, idx) => (
                                        <span
                                          key={idx}
                                          style={{
                                            fontSize: '11px',
                                            background: '#f0f4ff',
                                            color: '#667eea',
                                            padding: '3px 8px',
                                            borderRadius: '10px'
                                          }}
                                        >
                                          ✓ {reason}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div style={{
                                  fontSize: '24px',
                                  fontWeight: 'bold',
                                  color: '#667eea',
                                  background: '#f0f4ff',
                                  width: '50px',
                                  height: '50px',
                                  borderRadius: '12px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                  {org.matchScore}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Show All Organizers Button */}
                  <button
                    type="button"
                    onClick={loadAllOrganizers}
                    style={{
                      padding: '10px 20px',
                      background: 'white',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      color: '#495057',
                      marginBottom: showAllOrganizers ? '16px' : 0
                    }}
                  >
                    {showAllOrganizers ? '📋 Hide All Organizers' : '📋 Show All Organizers'}
                  </button>

                  {/* All Organizers List */}
                  {showAllOrganizers && allOrganizers.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#2c3e50' }}>All Available Organizers</h4>
                      <div style={{ display: 'grid', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                        {allOrganizers.map((org) => {
                          const isSelected = selectedOrganizers.some(o => o.organizerId === org._id);
                          return (
                            <div
                              key={`all-${org._id}`}
                              onClick={() => toggleOrganizerSelection(org)}
                              style={{
                                padding: '12px',
                                background: isSelected ? '#e8f4f8' : 'white',
                                border: isSelected ? '2px solid #667eea' : '1px solid #e5e5e5',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                              />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '600', fontSize: '14px', color: '#2c3e50' }}>
                                  {org.displayName || org.organizationName || org.name}
                                </div>
                                {/* Display Username */}
                                {(org.username || org.displayUsername) && (
                                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', fontFamily: 'monospace' }}>
                                    👤 {org.username || org.displayUsername}
                                  </div>
                                )}
                                {org.specialization && org.specialization !== 'General' && (
                                  <div style={{ fontSize: '12px', color: '#667eea', marginTop: '4px', fontWeight: '500' }}>
                                    🎯 {org.specialization}
                                  </div>
                                )}
                                {org.primaryOrganizerType && (
                                  <div style={{ fontSize: '11px', color: '#7f8c8d', marginTop: '2px' }}>
                                    {org.primaryOrganizerType.replace('_', ' ')}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected Organizers Summary */}
                  {selectedOrganizers.length > 0 && (
                    <div style={{ 
                      marginTop: '16px', 
                      padding: '12px', 
                      background: '#e8f4f8', 
                      borderRadius: '8px',
                      border: '2px solid #667eea'
                    }}>
                      <h4 style={{ margin: '0 0 8px 0', color: '#2c3e50', fontSize: '14px' }}>
                        ✓ Selected: {selectedOrganizers.length} organizer(s)
                      </h4>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {selectedOrganizers.map((org) => (
                          <span
                            key={org.organizerId}
                            style={{
                              fontSize: '13px',
                              background: '#667eea',
                              color: 'white',
                              padding: '6px 12px',
                              borderRadius: '16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            {org.name}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrganizers(selectedOrganizers.filter(o => o.organizerId !== org.organizerId));
                              }}
                              style={{
                                background: 'rgba(255,255,255,0.3)',
                                border: 'none',
                                borderRadius: '50%',
                                width: '18px',
                                height: '18px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white'
                              }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '14px 32px',
                  backgroundColor: '#16a085',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  transition: 'all 0.2s'
                }}
              >
                {loading ? '⏳ Creating Event...' : '✅ Create Event'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/events')}
                disabled={loading}
                style={{
                  padding: '14px 32px',
                  backgroundColor: '#f5f5f5',
                  color: '#606060',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
