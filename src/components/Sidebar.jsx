import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/sidebar.css';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const { user, hasRole, isAdmin, canCreateEvents, isVolunteer } = useAuth();

  const isActive = (path) => location.pathname === path;

  // Define menu items for each role
  const menuItems = {
    Volunteer: [
      { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
      { path: '/events', icon: '🎯', label: 'Browse Events' },
      { path: '/my-registrations', icon: '📝', label: 'My Registrations' },
      { path: '/scan', icon: '📱', label: 'Scan QR Code' },
      { path: '/certificates', icon: '🏆', label: 'Certificates' },
      { path: '/profile', icon: '👤', label: 'Profile' }
    ],
    Organizer: [
      { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
      { path: '/events', icon: '🎯', label: 'All Events' },
      { path: '/create-event', icon: '➕', label: 'Create Event' },
      { path: '/my-events', icon: '📋', label: 'My Events' },
      { path: '/volunteers', icon: '👥', label: 'Manage Volunteers' },
      { path: '/analytics', icon: '📊', label: 'Analytics' },
      { path: '/notifications', icon: '🔔', label: 'Notifications' },
      { path: '/profile', icon: '👤', label: 'Profile' }
    ],
    NGO: [
      { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
      { path: '/events', icon: '🎯', label: 'All Events' },
      { path: '/create-event', icon: '➕', label: 'Post Opportunity' },
      { path: '/my-events', icon: '📋', label: 'Our Events' },
      { path: '/ngo-volunteers', icon: '👥', label: 'All Volunteers' },
      { path: '/ngo-organizers', icon: '👨‍💼', label: 'All Organizers' },
      { path: '/event-gallery', icon: '📸', label: 'Event Gallery' },
      { path: '/analytics', icon: '📊', label: 'Analytics' },
      { path: '/profile', icon: '👤', label: 'Profile' }
    ],
    Admin: [
      { path: '/dashboard', icon: '🏠', label: 'Admin Dashboard' },
      { path: '/users', icon: '👥', label: 'Manage Users' },
      { path: '/ngo-approvals', icon: '✔️', label: 'NGO Approvals' },
      { path: '/events', icon: '🎯', label: 'All Events' },
      { path: '/analytics', icon: '📊', label: 'Analytics' },
      { path: '/settings', icon: '⚙️', label: 'Settings' },
      { path: '/profile', icon: '👤', label: 'Profile' }
    ]
  };

  // Get menu items based on user role
  const currentMenuItems = user ? menuItems[user.role] || menuItems.Volunteer : [];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-nav">
        {currentMenuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
            title={item.label}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Role Badge at Bottom */}
      {user && (
        <div className="sidebar-footer">
          <div className={`role-badge role-${user.role.toLowerCase()}`}>
            {user.role}
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
