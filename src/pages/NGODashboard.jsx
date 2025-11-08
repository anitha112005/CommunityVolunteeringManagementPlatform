import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/dashboard.css';

const NGODashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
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
        totalImpact: 0,
        myEvents: []
      });
    } finally {
      setLoading(false);
    }
  };

  const approvalStatus = user?.ngoApprovalStatus || 'pending';

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">NGO Dashboard 🤝</h1>
        <p className="dashboard-subtitle">
          {user?.ngoName || 'Your NGO Portal'}
        </p>
      </div>

      {/* Approval Status Banner */}
      {approvalStatus === 'pending' && (
        <div className="dashboard-section" style={{ 
          backgroundColor: '#fff3e0', 
          borderLeft: '4px solid #f57c00',
          marginBottom: '24px'
        }}>
          <div style={{ padding: '16px' }}>
            <h3 style={{ margin: '0 0 8px 0', color: '#e65100' }}>
              ⏳ Approval Pending
            </h3>
            <p style={{ margin: 0, fontSize: '14px', color: '#f57c00' }}>
              Your NGO account is awaiting admin approval. You'll be able to create events once approved.
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Opportunities Posted</span>
            <span className="stat-icon">🎯</span>
          </div>
          <div className="stat-value">{dashboardData?.eventsCreated || 0}</div>
          <div className="stat-change positive">
            <span>↑</span> Total events created
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Active Volunteers</span>
            <span className="stat-icon">👥</span>
          </div>
          <div className="stat-value">{dashboardData?.totalVolunteers || 0}</div>
          <div className="stat-change positive">
            <span>↑</span> Engaged community
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Total Impact</span>
            <span className="stat-icon">🌟</span>
          </div>
          <div className="stat-value">{dashboardData?.totalImpact || 0}</div>
          <div className="stat-change neutral">
            Hours contributed
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Partnerships</span>
            <span className="stat-icon">🤝</span>
          </div>
          <div className="stat-value">{dashboardData?.partnerships || 0}</div>
          <div className="stat-change neutral">
            Active collaborations
          </div>
        </div>
      </div>

      {/* Our Events Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">🎯</span>
            Our Opportunities
          </h2>
          {approvalStatus === 'approved' && (
            <Link to="/create-event" className="section-action">
              ➕ Post New Opportunity
            </Link>
          )}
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
            <h3 className="empty-state-title">No Opportunities Posted Yet</h3>
            <p className="empty-state-text">
              {approvalStatus === 'approved' 
                ? 'Start posting volunteering opportunities for your NGO!'
                : 'Once approved, you can post opportunities here.'}
            </p>
            {approvalStatus === 'approved' && (
              <Link to="/create-event" className="empty-state-action">
                Post Opportunity
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Analytics Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">📊</span>
            Impact Analytics
          </h2>
          <Link to="/analytics" className="section-action">
            View Details →
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Monthly Reach</div>
            <div className="stat-value" style={{ fontSize: '24px' }}>
              {dashboardData?.monthlyReach || 0}
            </div>
            <div className="stat-change positive">
              <span>↑</span> +12% from last month
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value" style={{ fontSize: '24px' }}>
              {dashboardData?.completionRate || 95}%
            </div>
            <div className="stat-change positive">
              <span>↑</span> Excellent performance
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Volunteer Satisfaction</div>
            <div className="stat-value" style={{ fontSize: '24px' }}>
              {dashboardData?.satisfaction || 4.8}⭐
            </div>
            <div className="stat-change positive">
              <span>↑</span> Highly rated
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
          {approvalStatus === 'approved' && (
            <Link to="/create-event" className="event-card-mini" style={{ textDecoration: 'none' }}>
              <h3 className="event-title">➕ Post Opportunity</h3>
              <p className="event-meta-item">Create a new volunteering event</p>
            </Link>
          )}

          <Link to="/my-events" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">📋 Manage Events</h3>
            <p className="event-meta-item">View and edit your opportunities</p>
          </Link>

          <Link to="/volunteers" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">👥 Volunteer Database</h3>
            <p className="event-meta-item">View registered volunteers</p>
          </Link>

          <Link to="/analytics" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">📊 Analytics</h3>
            <p className="event-meta-item">View impact reports and insights</p>
          </Link>

          <Link to="/profile" className="event-card-mini" style={{ textDecoration: 'none' }}>
            <h3 className="event-title">🏢 NGO Profile</h3>
            <p className="event-meta-item">Update your organization details</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;
