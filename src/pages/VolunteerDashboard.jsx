import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import RatingGraph from '../components/RatingGraph';
import BadgesPanel from '../components/BadgesPanel';
import Leaderboard from '../components/Leaderboard';
import '../styles/volunteer-dashboard.css';

const VolunteerDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [gamificationStats, setGamificationStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch dashboard data
      const data = await api.getDashboard();
      setDashboardData(data);
      
      // Fetch gamification stats
      try {
        const gamification = await api.get('/gamification/stats');
        console.log('📊 Gamification stats received:', gamification);
        setGamificationStats(gamification);
      } catch (gamError) {
        console.log('Gamification stats not available yet:', gamError);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set default data if API fails
      setDashboardData({
        totalHours: user?.totalHours || 0,
        eventsAttended: user?.eventsAttended?.length || 0,
        certificates: user?.certificates?.length || 0,
        upcomingEvents: []
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate volunteer rating from gamification stats
  const volunteerRating = gamificationStats?.volunteer?.rating || 1000;
  const volunteerLevel = Math.floor(volunteerRating / 200) + 1;
  const progressToNextLevel = ((volunteerRating % 200) / 200) * 100;

  // Calculate earned badges count - badges are in volunteer.badges
  const volunteerBadges = gamificationStats?.volunteer?.badges || [];
  const earnedBadgesCount = Array.isArray(volunteerBadges) 
    ? volunteerBadges.filter(b => b.earned).length 
    : 0;
  const totalBadges = 25; // Total possible badges

  // Debug logging
  console.log('📊 Dashboard Stats:', {
    totalHours: gamificationStats?.volunteer?.totalHours,
    totalEvents: gamificationStats?.volunteer?.totalEvents,
    volunteerBadges: volunteerBadges,
    earnedBadges: earnedBadgesCount,
    globalRank: gamificationStats?.globalRank,
    ratingHistory: gamificationStats?.ratingHistory,
    gamificationStats
  });

  // Calculate profile completion score
  const calculateProfileScore = () => {
    const weights = {
      name: 10,
      email: 10,
      phone: 15,
      bio: 20,
      address: 15,
      skills: 15,
      interests: 15
    };

    let totalScore = 0;
    let maxScore = 100;

    if (user?.name) totalScore += weights.name;
    if (user?.email) totalScore += weights.email;
    if (user?.phone && user.phone.trim()) totalScore += weights.phone;
    if (user?.bio && user.bio.trim()) totalScore += weights.bio;
    if (user?.address && user.address.trim()) totalScore += weights.address;
    if (user?.skills && user.skills.length > 0) totalScore += weights.skills;
    if (user?.interests && user.interests.length > 0) totalScore += weights.interests;

    return Math.round(totalScore);
  };

  const profileScore = calculateProfileScore();

  if (loading) {
    return (
      <div className="volunteer-dashboard loading">
        <div className="loading-spinner"></div>
        <p>Loading your volunteer journey...</p>
      </div>
    );
  }

  return (
    <div className="volunteer-dashboard">
      {/* Hero Header */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Welcome back, <span className="highlight">{user?.name}!</span> 👋
            </h1>
            <p className="hero-subtitle">
              Your impact matters. Keep making a difference in your community!
            </p>
          </div>
          
          <div className="hero-rating">
            <div className="rating-display">
              <div className="rating-badge">
                <span className="rating-value">{volunteerRating}</span>
                <span className="rating-label">Rating</span>
              </div>
              <div className="level-info">
                <span className="level-badge">Level {volunteerLevel}</span>
                <div className="level-progress">
                  <div className="progress-bar-small">
                    <div 
                      className="progress-fill-small" 
                      style={{ width: `${progressToNextLevel}%` }}
                    ></div>
                  </div>
                  <span className="progress-text-small">
                    {200 - (volunteerRating % 200)} pts to Level {volunteerLevel + 1}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card hours">
          <div className="stat-icon">⏱️</div>
          <div className="stat-details">
            <h3 className="stat-value">{gamificationStats?.volunteer?.totalHours || 0}</h3>
            <p className="stat-label">Hours Volunteered</p>
            <span className="stat-badge success">+{Math.min(gamificationStats?.volunteer?.totalHours || 0, 10)}h this month</span>
          </div>
        </div>

        <div className="stat-card events">
          <div className="stat-icon">🎯</div>
          <div className="stat-details">
            <h3 className="stat-value">{gamificationStats?.volunteer?.totalEvents || 0}</h3>
            <p className="stat-label">Events Completed</p>
            <span className="stat-badge info">Keep it up!</span>
          </div>
        </div>

        <div className="stat-card badges">
          <div className="stat-icon">🏆</div>
          <div className="stat-details">
            <h3 className="stat-value">{earnedBadgesCount}/{totalBadges}</h3>
            <p className="stat-label">Badges Earned</p>
            <span className="stat-badge warning">{totalBadges - earnedBadgesCount} to unlock</span>
          </div>
        </div>

        <div className="stat-card ranking">
          <div className="stat-icon">⭐</div>
          <div className="stat-details">
            <h3 className="stat-value">#{gamificationStats?.globalRank || '--'}</h3>
            <p className="stat-label">Global Ranking</p>
            <span className="stat-badge primary">Top volunteer</span>
          </div>
        </div>
      </div>

      {/* Upcoming Events Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">🎯</span>
            Upcoming Events
          </h2>
          <Link to="/dashboard/events" className="section-action">
            Browse All Events →
          </Link>
        </div>

        {dashboardData?.upcomingEvents?.length > 0 ? (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
            gap: '20px' 
          }}>
            {dashboardData.upcomingEvents
              .filter(event => {
                // Extra safety: Filter out events that have already ended
                const eventEndDate = new Date(event.dateEnd)
                const now = new Date()
                return eventEndDate > now
              })
              .map((event) => {
              const eventStartDate = new Date(event.dateStart)
              const eventEndDate = new Date(event.dateEnd)
              const today = new Date()
              const isOngoing = eventStartDate <= today && eventEndDate >= today
              const daysUntil = Math.ceil((eventStartDate - today) / (1000 * 60 * 60 * 24))

              return (
                <div 
                  key={event._id} 
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '20px',
                    backgroundColor: 'white',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#16a085'
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {/* Event Status Badge */}
                  {isOngoing ? (
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '700',
                      backgroundColor: '#d1fae5',
                      color: '#10b981',
                      marginBottom: '12px'
                    }}>
                      🔴 HAPPENING NOW
                    </span>
                  ) : daysUntil <= 7 ? (
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '700',
                      backgroundColor: '#fef3c7',
                      color: '#f59e0b',
                      marginBottom: '12px'
                    }}>
                      🔥 UPCOMING SOON
                    </span>
                  ) : (
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '700',
                      backgroundColor: '#dbeafe',
                      color: '#3b82f6',
                      marginBottom: '12px'
                    }}>
                      📅 UPCOMING
                    </span>
                  )}

                  <h3 style={{ 
                    margin: '0 0 12px 0',
                    fontSize: '18px',
                    fontWeight: '700',
                    color: '#1f2937',
                    lineHeight: '1.4'
                  }}>
                    {event.title}
                  </h3>

                  <p style={{
                    margin: '0 0 16px 0',
                    fontSize: '14px',
                    color: '#6b7280',
                    lineHeight: '1.5',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {event.description || 'Join us for this amazing volunteering opportunity!'}
                  </p>

                  <div style={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    fontSize: '13px',
                    color: '#6b7280',
                    marginBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>📅</span>
                      <span style={{ fontWeight: '500' }}>
                        {eventStartDate.toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>📍</span>
                      <span style={{ fontWeight: '500' }}>{event.location}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>👥</span>
                      <span style={{ fontWeight: '500' }}>
                        {event.registeredCount || 0}/{event.capacity} registered
                      </span>
                    </div>
                    {event.organizer && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>🏢</span>
                        <span style={{ fontWeight: '500' }}>
                          {event.organizer.organizationName || event.organizer.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    paddingTop: '12px',
                    borderTop: '1px solid #f3f4f6'
                  }}>
                    {event.category && (
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: '#f3f4f6',
                        color: '#6b7280'
                      }}>
                        {event.category}
                      </span>
                    )}
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '600',
                      backgroundColor: event.registeredCount >= event.capacity ? '#fee2e2' : '#d1fae5',
                      color: event.registeredCount >= event.capacity ? '#ef4444' : '#10b981'
                    }}>
                      {event.registeredCount >= event.capacity ? 'Full' : 'Open'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: '#f9fafb',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
            <h3 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: '20px', fontWeight: '700' }}>
              No Upcoming Events
            </h3>
            <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
              Browse available opportunities and register for events!
            </p>
            <Link 
              to="/dashboard/events" 
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#16a085',
                color: 'white',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Find Events
            </Link>
          </div>
        )}
      </div>

      {/* Rating & Achievements Section */}
      <div className="dashboard-grid">
        {/* Gamification Section */}
        <div className="gamification-section">
          {/* Rating Graph */}
          <div className="dashboard-section section-card">
            <div className="section-header">
              <h2 className="section-title">
                <span className="title-icon">📈</span>
                Rating Progress
              </h2>
            </div>
            <RatingGraph volunteerId={user?._id} />
          </div>

          {/* Badges Panel */}
          <div className="dashboard-section section-card">
            <div className="section-header">
              <h2 className="section-title">
                <span className="title-icon">🏆</span>
                Your Badges
              </h2>
            </div>
            <BadgesPanel />
          </div>
        </div>

        {/* Leaderboard Section */}
        <div className="dashboard-section leaderboard-section">
          <div className="section-header">
            <h2 className="section-title">
              <span className="title-icon">🏅</span>
              Community Leaderboard
            </h2>
            <Link to="/leaderboard" className="section-link">
              View Full →
            </Link>
          </div>
          <Leaderboard limit={10} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-bar">
        <Link to="/events" className="action-button primary">
          <span className="action-icon">🔍</span>
          <span className="action-text">Find Events</span>
        </Link>
        <Link to="/profile" className="action-button secondary">
          <span className="action-icon">👤</span>
          <span className="action-text">My Profile</span>
        </Link>
        <Link to="/qr-scanner" className="action-button accent">
          <span className="action-icon">📱</span>
          <span className="action-text">Scan QR</span>
        </Link>
        <Link to="/certificates" className="action-button success">
          <span className="action-icon">�</span>
          <span className="action-text">Certificates</span>
        </Link>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
