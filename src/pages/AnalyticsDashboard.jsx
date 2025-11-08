import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/analytics.css';

const AnalyticsDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [demographics, setDemographics] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState({
    startDate: getDefaultStartDate(),
    endDate: new Date().toISOString().split('T')[0]
  });
  const [eventTypeFilter, setEventTypeFilter] = useState('all');

  // Get default start date (30 days ago)
  function getDefaultStartDate() {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  }

  useEffect(() => {
    fetchAnalytics();
    fetchDemographics();
  }, [dateRange, eventTypeFilter]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/analytics/dashboard', {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          eventType: eventTypeFilter
        }
      });
      setAnalyticsData(response);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDemographics = async () => {
    try {
      const response = await api.get('/analytics/demographics');
      setDemographics(response);
    } catch (error) {
      console.error('Failed to fetch demographics:', error);
    }
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const exportData = async (type) => {
    try {
      const response = await api.get('/analytics/export', {
        params: {
          type,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }
      });

      // Convert to CSV and download
      if (response.success && response.data) {
        const csv = convertToCSV(response.data, response.headers);
        downloadCSV(csv, `${type}_export_${new Date().toISOString().split('T')[0]}.csv`);
      }
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Export failed. Please try again.');
    }
  };

  const convertToCSV = (data, headers) => {
    const headerRow = headers.join(',');
    const dataRows = data.map(row => {
      return headers.map(header => {
        const value = row[header.toLowerCase().replace(/ /g, '')] || '';
        return `"${value}"`;
      }).join(',');
    });
    return [headerRow, ...dataRows].join('\n');
  };

  const downloadCSV = (csv, filename) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="analytics-dashboard">
        <div className="analytics-loading">
          <div className="loading-spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  const { overview, retentionData, eventPerformance, trendAnalysis, comparisonMetrics, volunteerEngagement, categoryDistribution, topVolunteers } = analyticsData || {};

  return (
    <div className="analytics-dashboard">
      {/* Header */}
      <div className="analytics-header">
        <div className="header-content">
          <h1 className="analytics-title">📊 Analytics Dashboard</h1>
          <p className="analytics-subtitle">Comprehensive insights into platform performance</p>
        </div>

        {/* Date Range Filters */}
        <div className="analytics-filters">
          <div className="filter-group">
            <label>Start Date:</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
              className="date-input"
            />
          </div>
          <div className="filter-group">
            <label>End Date:</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
              className="date-input"
            />
          </div>
          <div className="filter-group">
            <label>Event Type:</label>
            <select
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Events</option>
              <option value="Regular Event">Regular Events</option>
              <option value="Skilled Event">Skilled Events</option>
            </select>
          </div>
          <button className="filter-apply-btn" onClick={fetchAnalytics}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="analytics-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📈 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'retention' ? 'active' : ''}`}
          onClick={() => setActiveTab('retention')}
        >
          🔄 Retention
        </button>
        <button
          className={`tab-btn ${activeTab === 'performance' ? 'active' : ''}`}
          onClick={() => setActiveTab('performance')}
        >
          🎯 Performance
        </button>
        <button
          className={`tab-btn ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          📊 Trends
        </button>
        <button
          className={`tab-btn ${activeTab === 'demographics' ? 'active' : ''}`}
          onClick={() => setActiveTab('demographics')}
        >
          👥 Demographics
        </button>
      </div>

      {/* Tab Content */}
      <div className="analytics-content">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="tab-panel">
            {/* KPI Cards */}
            <div className="kpi-grid">
              <div className="kpi-card primary">
                <div className="kpi-icon">👥</div>
                <div className="kpi-details">
                  <div className="kpi-value">{overview?.totalVolunteers || 0}</div>
                  <div className="kpi-label">Total Volunteers</div>
                  {comparisonMetrics?.changes?.volunteers !== undefined && (
                    <div className={`kpi-change ${comparisonMetrics.changes.volunteers >= 0 ? 'positive' : 'negative'}`}>
                      {comparisonMetrics.changes.volunteers >= 0 ? '↑' : '↓'} {Math.abs(comparisonMetrics.changes.volunteers)}% vs previous period
                    </div>
                  )}
                </div>
              </div>

              <div className="kpi-card success">
                <div className="kpi-icon">🎯</div>
                <div className="kpi-details">
                  <div className="kpi-value">{overview?.totalEvents || 0}</div>
                  <div className="kpi-label">Total Events</div>
                  {comparisonMetrics?.changes?.events !== undefined && (
                    <div className={`kpi-change ${comparisonMetrics.changes.events >= 0 ? 'positive' : 'negative'}`}>
                      {comparisonMetrics.changes.events >= 0 ? '↑' : '↓'} {Math.abs(comparisonMetrics.changes.events)}% vs previous period
                    </div>
                  )}
                </div>
              </div>

              <div className="kpi-card warning">
                <div className="kpi-icon">📝</div>
                <div className="kpi-details">
                  <div className="kpi-value">{overview?.totalRegistrations || 0}</div>
                  <div className="kpi-label">Total Registrations</div>
                  {comparisonMetrics?.changes?.registrations !== undefined && (
                    <div className={`kpi-change ${comparisonMetrics.changes.registrations >= 0 ? 'positive' : 'negative'}`}>
                      {comparisonMetrics.changes.registrations >= 0 ? '↑' : '↓'} {Math.abs(comparisonMetrics.changes.registrations)}% vs previous period
                    </div>
                  )}
                </div>
              </div>

              <div className="kpi-card info">
                <div className="kpi-icon">⏱️</div>
                <div className="kpi-details">
                  <div className="kpi-value">{comparisonMetrics?.current?.hours || 0}</div>
                  <div className="kpi-label">Hours Contributed</div>
                  {comparisonMetrics?.changes?.hours !== undefined && (
                    <div className={`kpi-change ${comparisonMetrics.changes.hours >= 0 ? 'positive' : 'negative'}`}>
                      {comparisonMetrics.changes.hours >= 0 ? '↑' : '↓'} {Math.abs(comparisonMetrics.changes.hours)}% vs previous period
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Category Distribution */}
            <div className="analytics-section">
              <h2 className="section-title">📊 Event Category Distribution</h2>
              <div className="category-chart">
                {categoryDistribution && categoryDistribution.length > 0 ? (
                  <div className="bar-chart">
                    {categoryDistribution.map((category, index) => {
                      const maxCount = Math.max(...categoryDistribution.map(c => c.count));
                      const percentage = (category.count / maxCount) * 100;
                      return (
                        <div key={index} className="bar-item">
                          <div className="bar-label">{category._id || 'Uncategorized'}</div>
                          <div className="bar-container">
                            <div
                              className="bar-fill"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="bar-value">{category.count}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="no-data">No category data available</p>
                )}
              </div>
            </div>

            {/* Top Volunteers */}
            <div className="analytics-section">
              <h2 className="section-title">🏆 Top Volunteers</h2>
              <div className="top-volunteers-list">
                {topVolunteers && topVolunteers.length > 0 ? (
                  topVolunteers.map((volunteer, index) => (
                    <div key={volunteer._id} className="volunteer-item">
                      <div className="volunteer-rank">#{index + 1}</div>
                      <div className="volunteer-info">
                        <div className="volunteer-name">{volunteer.name}</div>
                        <div className="volunteer-stats">
                          ⭐ {volunteer.volunteerRating} rating • 
                          ⏱️ {volunteer.totalHours || 0} hours • 
                          🎯 {volunteer.eventsAttended?.length || 0} events
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data">No volunteer data available</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RETENTION TAB */}
        {activeTab === 'retention' && (
          <div className="tab-panel">
            <div className="retention-metrics">
              <div className="metric-card">
                <div className="metric-label">Retention Rate</div>
                <div className="metric-value large">{retentionData?.retentionRate || 0}%</div>
                <div className="metric-description">
                  Volunteers who attended 2+ events
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-label">Recurring Volunteers</div>
                <div className="metric-value">{retentionData?.recurringVolunteers || 0}</div>
                <div className="metric-description">
                  Out of {retentionData?.totalVolunteers || 0} total
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-label">One-Time Volunteers</div>
                <div className="metric-value">{retentionData?.oneTimeVolunteers || 0}</div>
                <div className="metric-description">
                  Attended only 1 event
                </div>
              </div>
            </div>

            {/* Retention Buckets Chart */}
            <div className="analytics-section">
              <h2 className="section-title">📊 Volunteer Engagement Distribution</h2>
              <div className="retention-buckets">
                {retentionData?.retentionBuckets && Object.entries(retentionData.retentionBuckets).map(([bucket, count]) => {
                  const total = retentionData.totalVolunteers || 1;
                  const percentage = ((count / total) * 100).toFixed(1);
                  return (
                    <div key={bucket} className="bucket-item">
                      <div className="bucket-header">
                        <span className="bucket-label">{bucket}</span>
                        <span className="bucket-count">{count} volunteers</span>
                      </div>
                      <div className="bucket-bar-container">
                        <div
                          className="bucket-bar-fill"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <div className="bucket-percentage">{percentage}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PERFORMANCE TAB */}
        {activeTab === 'performance' && (
          <div className="tab-panel">
            <div className="performance-summary">
              <div className="summary-card">
                <div className="summary-icon">🎯</div>
                <div className="summary-content">
                  <div className="summary-value">{eventPerformance?.avgRegistrationRate || 0}%</div>
                  <div className="summary-label">Avg Registration Rate</div>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon">✅</div>
                <div className="summary-content">
                  <div className="summary-value">{eventPerformance?.avgAttendanceRate || 0}%</div>
                  <div className="summary-label">Avg Attendance Rate</div>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon">📅</div>
                <div className="summary-content">
                  <div className="summary-value">{eventPerformance?.completedEvents || 0}</div>
                  <div className="summary-label">Completed Events</div>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon">🔜</div>
                <div className="summary-content">
                  <div className="summary-value">{eventPerformance?.upcomingEvents || 0}</div>
                  <div className="summary-label">Upcoming Events</div>
                </div>
              </div>
            </div>

            {/* Event Performance Table */}
            <div className="analytics-section">
              <h2 className="section-title">📋 Event Performance Details</h2>
              <div className="performance-table-container">
                <table className="performance-table">
                  <thead>
                    <tr>
                      <th>Event Name</th>
                      <th>Category</th>
                      <th>Capacity</th>
                      <th>Registered</th>
                      <th>Attended</th>
                      <th>Registration Rate</th>
                      <th>Attendance Rate</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventPerformance?.eventMetrics && eventPerformance.eventMetrics.length > 0 ? (
                      eventPerformance.eventMetrics.map((event) => (
                        <tr key={event.eventId}>
                          <td className="event-name">{event.eventName}</td>
                          <td>{event.category}</td>
                          <td>{event.capacity}</td>
                          <td>{event.registered}</td>
                          <td>{event.attended}</td>
                          <td>
                            <span className={`rate-badge ${event.registrationRate >= 80 ? 'high' : event.registrationRate >= 50 ? 'medium' : 'low'}`}>
                              {event.registrationRate}%
                            </span>
                          </td>
                          <td>
                            <span className={`rate-badge ${event.attendanceRate >= 80 ? 'high' : event.attendanceRate >= 50 ? 'medium' : 'low'}`}>
                              {event.attendanceRate}%
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${event.status}`}>
                              {event.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="no-data">No event data available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TRENDS TAB */}
        {activeTab === 'trends' && (
          <div className="tab-panel">
            {/* Volunteers Trend */}
            <div className="analytics-section">
              <h2 className="section-title">👥 Volunteer Growth Trend</h2>
              <LineChart data={trendAnalysis?.volunteers} label="New Volunteers" color="#6366f1" />
            </div>

            {/* Events Trend */}
            <div className="analytics-section">
              <h2 className="section-title">🎯 Events Created Trend</h2>
              <LineChart data={trendAnalysis?.events} label="Events Created" color="#10b981" />
            </div>

            {/* Hours Trend */}
            <div className="analytics-section">
              <h2 className="section-title">⏱️ Hours Contributed Trend</h2>
              <LineChart data={trendAnalysis?.hours} label="Hours" color="#f59e0b" />
            </div>

            {/* Registrations Trend */}
            <div className="analytics-section">
              <h2 className="section-title">📝 Registrations Trend</h2>
              <LineChart data={trendAnalysis?.registrations} label="Registrations" color="#ef4444" />
            </div>
          </div>
        )}

        {/* DEMOGRAPHICS TAB */}
        {activeTab === 'demographics' && (
          <div className="tab-panel">
            <div className="demographics-grid">
              {/* Skills Distribution */}
              <div className="analytics-section">
                <h2 className="section-title">🎓 Top Volunteer Skills</h2>
                <div className="demographics-chart">
                  {demographics?.skillsDistribution && demographics.skillsDistribution.length > 0 ? (
                    demographics.skillsDistribution.map((item, index) => {
                      const maxCount = demographics.skillsDistribution[0].count;
                      const percentage = (item.count / maxCount) * 100;
                      return (
                        <div key={index} className="demo-item">
                          <div className="demo-label">{item.skill}</div>
                          <div className="demo-bar-container">
                            <div
                              className="demo-bar-fill skills"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="demo-value">{item.count}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="no-data">No skills data available</p>
                  )}
                </div>
              </div>

              {/* Interests Distribution */}
              <div className="analytics-section">
                <h2 className="section-title">❤️ Top Volunteer Interests</h2>
                <div className="demographics-chart">
                  {demographics?.interestsDistribution && demographics.interestsDistribution.length > 0 ? (
                    demographics.interestsDistribution.map((item, index) => {
                      const maxCount = demographics.interestsDistribution[0].count;
                      const percentage = (item.count / maxCount) * 100;
                      return (
                        <div key={index} className="demo-item">
                          <div className="demo-label">{item.interest}</div>
                          <div className="demo-bar-container">
                            <div
                              className="demo-bar-fill interests"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="demo-value">{item.count}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="no-data">No interests data available</p>
                  )}
                </div>
              </div>
            </div>

            {/* Engagement Distribution */}
            <div className="analytics-section">
              <h2 className="section-title">📊 Volunteer Engagement Levels</h2>
              <div className="engagement-grid">
                <div className="engagement-card high">
                  <div className="engagement-icon">🔥</div>
                  <div className="engagement-value">{volunteerEngagement?.distribution?.high || 0}</div>
                  <div className="engagement-label">High Engagement</div>
                  <div className="engagement-description">5+ events attended</div>
                </div>
                <div className="engagement-card medium">
                  <div className="engagement-icon">⚡</div>
                  <div className="engagement-value">{volunteerEngagement?.distribution?.medium || 0}</div>
                  <div className="engagement-label">Medium Engagement</div>
                  <div className="engagement-description">2-4 events attended</div>
                </div>
                <div className="engagement-card low">
                  <div className="engagement-icon">💤</div>
                  <div className="engagement-value">{volunteerEngagement?.distribution?.low || 0}</div>
                  <div className="engagement-label">Low Engagement</div>
                  <div className="engagement-description">0-1 events attended</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export Actions */}
      <div className="analytics-actions">
        <h3>📥 Export Data</h3>
        <div className="export-buttons">
          <button className="export-btn" onClick={() => exportData('volunteers')}>
            📊 Export Volunteers (CSV)
          </button>
          <button className="export-btn" onClick={() => exportData('events')}>
            📅 Export Events (CSV)
          </button>
          <button className="export-btn" onClick={() => exportData('registrations')}>
            📝 Export Registrations (CSV)
          </button>
        </div>
      </div>
    </div>
  );
};

// Simple Line Chart Component
const LineChart = ({ data, label, color }) => {
  if (!data || data.length === 0) {
    return <p className="no-data">No trend data available</p>;
  }

  const maxValue = Math.max(...data.map(d => d.value));
  const chartHeight = 300;

  return (
    <div className="line-chart">
      <svg width="100%" height={chartHeight} viewBox="0 0 800 300">
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map(i => (
          <line
            key={i}
            x1="50"
            y1={50 + (i * 50)}
            x2="750"
            y2={50 + (i * 50)}
            stroke="#e5e7eb"
            strokeWidth="1"
          />
        ))}

        {/* Y-axis labels */}
        {[0, 1, 2, 3, 4].map(i => {
          const value = Math.round(maxValue - (i * maxValue / 4));
          return (
            <text
              key={i}
              x="40"
              y={55 + (i * 50)}
              fontSize="12"
              fill="#6b7280"
              textAnchor="end"
            >
              {value}
            </text>
          );
        })}

        {/* Line path */}
        <polyline
          points={data.map((point, index) => {
            const x = 50 + (index * (700 / (data.length - 1 || 1)));
            const y = 250 - ((point.value / maxValue) * 200);
            return `${x},${y}`;
          }).join(' ')}
          fill="none"
          stroke={color}
          strokeWidth="3"
        />

        {/* Data points */}
        {data.map((point, index) => {
          const x = 50 + (index * (700 / (data.length - 1 || 1)));
          const y = 250 - ((point.value / maxValue) * 200);
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="5"
              fill={color}
            />
          );
        })}

        {/* X-axis labels */}
        {data.map((point, index) => {
          if (index % Math.ceil(data.length / 6) === 0 || index === data.length - 1) {
            const x = 50 + (index * (700 / (data.length - 1 || 1)));
            return (
              <text
                key={index}
                x={x}
                y="280"
                fontSize="11"
                fill="#6b7280"
                textAnchor="middle"
              >
                {point.month}
              </text>
            );
          }
          return null;
        })}
      </svg>
    </div>
  );
};

export default AnalyticsDashboard;
