import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import '../styles/admin-dashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [platformStats, setPlatformStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('all');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, usersResponse, eventsResponse] = await Promise.all([
        api.get('/admin/platform-stats'),
        api.get('/admin/users'),
        api.get('/admin/events')
      ]);

      setPlatformStats(statsResponse.data);
      setUsers(usersResponse.data.users);
      setEvents(eventsResponse.data.events);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      alert('Error loading admin dashboard. Please check your permissions.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='admin-dashboard loading'>
        <div className='loading-spinner'></div>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className='admin-dashboard'>
      <div className='dashboard-header'>
        <div className='header-content'>
          <h1 className='dashboard-title'>Admin Dashboard </h1>
          <p className='dashboard-subtitle'>Platform Management & Monitoring</p>
        </div>
      </div>
      <div className='admin-content'>
        <h2>Admin Dashboard - Full implementation in progress...</h2>
        <p>Stats: {JSON.stringify(platformStats)}</p>
        <p>Users: {users.length}</p>
        <p>Events: {events.length}</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
