import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import RatingGraph from '../components/RatingGraph';
import BadgesPanel from '../components/BadgesPanel';
import Leaderboard from '../components/Leaderboard';
import '../styles/dashboard.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [gamificationStats, setGamificationStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    address: user?.address || '',
    profilePhoto: user?.profilePhoto || '',
    department: user?.department || '',
    skills: user?.skills?.join(', ') || '',
    interests: user?.interests?.join(', ') || '',
    organizationName: user?.organizationName || '',
    ngoName: user?.ngoName || '',
    ngoWebsite: user?.ngoWebsite || ''
  });

  useEffect(() => {
    if (user?.role === 'Volunteer') {
      fetchGamificationStats();
    }
  }, [user]);

  const fetchGamificationStats = async () => {
    try {
      const response = await api.get('/gamification/stats');
      setGamificationStats(response.data);
    } catch (error) {
      console.error('Error fetching gamification stats:', error);
    } finally {
      setLoadingStats(false);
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

    try {
      const userId = user?._id || user?.id;
      if (!userId) {
        throw new Error('User ID not found. Please log in again.');
      }

      const updateData = {
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        address: formData.address
      };

      if (user.role === 'Volunteer') {
        updateData.department = formData.department;
        updateData.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        updateData.interests = formData.interests.split(',').map(s => s.trim()).filter(Boolean);
      } else if (user.role === 'Organizer') {
        updateData.department = formData.department;
        updateData.organizationName = formData.organizationName;
      } else if (user.role === 'NGO') {
        updateData.ngoName = formData.ngoName;
        updateData.ngoWebsite = formData.ngoWebsite;
      }

      const updatedUser = await api.updateProfile(userId, updateData);
      updateUser(updatedUser);
      setMessage('✅ Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      setMessage('❌ Failed to update profile: ' + (error.error || error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '32px',
          padding: '24px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Profile Photo */}
            <div style={{ position: 'relative' }}>
              {user?.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.name}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid #6366f1'
                  }}
                />
              ) : (
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  fontWeight: 'bold',
                  color: 'white',
                  border: '4px solid #6366f1'
                }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Name and Role */}
            <div>
              <h1 style={{ margin: 0, fontSize: '28px', color: '#1f2937' }}>{user?.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                <span style={{
                  padding: '4px 12px',
                  background: user?.role === 'Volunteer' ? '#dbeafe' : '#fef3c7',
                  color: user?.role === 'Volunteer' ? '#1e40af' : '#92400e',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  {user?.role}
                </span>
                {user?.department && (
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>
                    📚 {user.department}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Edit Button */}
          <button
            onClick={() => setEditing(!editing)}
            style={{
              padding: '12px 24px',
              background: editing ? '#f3f4f6' : '#6366f1',
              color: editing ? '#374151' : 'white',
              border: editing ? '1px solid #d1d5db' : 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {editing ? '✕ Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Rating & Rewards Section - Only for Volunteers */}
        {user?.role === 'Volunteer' && !editing && (
          <div style={{ marginBottom: '32px' }}>
            {/* Quick Stats Cards */}
            {gamificationStats && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  padding: '20px',
                  borderRadius: '12px',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                }}>
                  <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Volunteer Rating</div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                    {gamificationStats.volunteer?.rating || 1000}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    Rank #{gamificationStats.globalRank || '-'}
                  </div>
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  padding: '20px',
                  borderRadius: '12px',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(240, 147, 251, 0.3)'
                }}>
                  <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Points</div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                    {gamificationStats.volunteer?.totalPoints || 0}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    {gamificationStats.volunteer?.badges?.length || 0} Badges Earned
                  </div>
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  padding: '20px',
                  borderRadius: '12px',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(79, 172, 254, 0.3)'
                }}>
                  <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Events Completed</div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                    {gamificationStats.volunteer?.totalEvents || 0}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    {gamificationStats.volunteer?.skilledEvents || 0} Skilled Events
                  </div>
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                  padding: '20px',
                  borderRadius: '12px',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(250, 112, 154, 0.3)'
                }}>
                  <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Hours Contributed</div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                    {gamificationStats.volunteer?.totalHours || 0}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    Volunteer Time
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Edit Profile Form - Only shown when editing */}
        {editing && (
          <div style={{
            background: 'white',
            padding: '32px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '32px'
          }}>
            <h2 style={{ marginBottom: '24px', fontSize: '20px', color: '#1f2937' }}>✏️ Edit Profile Information</h2>
            
            {message && (
              <div style={{
                padding: '12px 16px',
                background: message.includes('✅') ? '#d1fae5' : '#fee2e2',
                color: message.includes('✅') ? '#065f46' : '#991b1b',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '14px'
              }}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Name */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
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

                {/* Email (read-only) */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={user?.email}
                    disabled
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      background: '#f9fafb',
                      color: '#6b7280'
                    }}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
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

                {/* Department - for Volunteers and Organizers */}
                {(user?.role === 'Volunteer' || user?.role === 'Organizer') && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                      Department
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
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
                )}

                {/* Organization Name - for Organizers */}
                {user?.role === 'Organizer' && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                      Organization Name
                    </label>
                    <input
                      type="text"
                      name="organizationName"
                      value={formData.organizationName}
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
                )}

                {/* NGO Name - for NGOs */}
                {user?.role === 'NGO' && (
                  <>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                        NGO Name
                      </label>
                      <input
                        type="text"
                        name="ngoName"
                        value={formData.ngoName}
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
                        Website
                      </label>
                      <input
                        type="url"
                        name="ngoWebsite"
                        value={formData.ngoWebsite}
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
                  </>
                )}
              </div>

              {/* Skills - for Volunteers */}
              {user?.role === 'Volunteer' && (
                <div style={{ marginTop: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    placeholder="e.g., Teaching, Coding, Event Management"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              )}

              {/* Interests - for Volunteers */}
              {user?.role === 'Volunteer' && (
                <div style={{ marginTop: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="interests"
                    value={formData.interests}
                    onChange={handleChange}
                    placeholder="e.g., Education, Environment, Healthcare"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              )}

              {/* Bio */}
              <div style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Tell us about yourself..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Address */}
              <div style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Submit Button */}
              <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '12px 32px',
                    background: loading ? '#9ca3af' : '#6366f1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? '⏳ Saving...' : '💾 Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  style={{
                    padding: '12px 32px',
                    background: '#f3f4f6',
                    color: '#374151',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Gamification Section - Only for Volunteers, at the bottom */}
        {user?.role === 'Volunteer' && !editing && (
          <div style={{ marginTop: '32px' }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              🎮 Rating & Achievements
            </h2>

            {/* Loading State */}
            {loadingStats ? (
              <div style={{
                background: 'white',
                padding: '60px',
                borderRadius: '12px',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                marginBottom: '24px'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
                <p style={{ color: '#6b7280', fontSize: '16px' }}>Loading your achievements...</p>
              </div>
            ) : gamificationStats ? (
              <>
                {/* Rating Graph */}
                <div style={{ marginBottom: '24px' }}>
                  <RatingGraph />
                </div>

                {/* Two Column Layout */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
                  {/* Badges Panel */}
                  <div>
                    <BadgesPanel />
                  </div>

                  {/* Mini Leaderboard */}
                  <div>
                    <Leaderboard limit={5} />
                  </div>
                </div>
              </>
            ) : (
              <div style={{
                background: 'white',
                padding: '60px',
                borderRadius: '12px',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                marginBottom: '24px'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <h3 style={{ color: '#1f2937', marginBottom: '8px', fontSize: '20px' }}>
                  Start Your Journey
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '20px', fontSize: '14px' }}>
                  Complete events to unlock achievements and climb the leaderboard!
                </p>
                <Link 
                  to="/events"
                  style={{
                    display: 'inline-block',
                    padding: '12px 24px',
                    background: '#6366f1',
                    color: 'white',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '14px'
                  }}
                >
                  Browse Events
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
