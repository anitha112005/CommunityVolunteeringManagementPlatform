# CVMP Role-Based System - Complete Implementation Guide

## 🎯 Project Overview

This document contains the complete implementation for a YouTube-like, role-based Volunteer Management Platform with 4 user roles: Volunteer, Organizer, NGO, and Admin.

---

## 📁 Complete Folder Structure

```
CVMP/
├── backend/
│   ├── controllers/
│   │   ├── authController.js          ✅ UPDATED - Role-based auth
│   │   ├── eventController.js         ✅ EXISTS
│   │   ├── profileController.js       ✅ NEW - Profile management
│   │   ├── volunteerController.js     🔜 TODO - Volunteer-specific
│   │   ├── organizerController.js     🔜 TODO - Organizer-specific
│   │   ├── ngoController.js           🔜 TODO - NGO-specific
│   │   └── adminController.js         🔜 TODO - Admin-specific
│   ├── middleware/
│   │   └── roleMiddleware.js          ✅ NEW - Role authorization
│   ├── models/
│   │   ├── User.js                    ✅ UPDATED - Enhanced with roles
│   │   ├── Event.js                   ✅ EXISTS
│   │   ├── Registration.js            ✅ EXISTS
│   │   └── Attendance.js              ✅ EXISTS
│   ├── routes/
│   │   ├── auth.js                    ✅ EXISTS
│   │   ├── events.js                  ✅ EXISTS
│   │   ├── profile.js                 ✅ NEW - Profile routes
│   │   ├── volunteer.js               🔜 TODO
│   │   ├── organizer.js               🔜 TODO
│   │   ├── ngo.js                     🔜 TODO
│   │   └── admin.js                   🔜 TODO
│   ├── utils/
│   │   └── jwt.js                     ✅ EXISTS
│   ├── .env                           ✅ EXISTS
│   └── server.js                      ✅ UPDATED
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx             ✅ NEW - Top navbar
│   │   │   ├── Sidebar.jsx            🔜 NEXT - Role-based menu
│   │   │   └── MainLayout.jsx         🔜 NEXT - YouTube-like container
│   │   ├── Navbar.jsx                 ✅ EXISTS (landing page)
│   │   ├── Carousel.jsx               ✅ EXISTS
│   │   └── EventCard.jsx              ✅ EXISTS
│   ├── context/
│   │   └── AuthContext.jsx            ✅ NEW - Auth state management
│   ├── pages/
│   │   ├── Landing.jsx                ✅ EXISTS
│   │   ├── AuthLogin.jsx              ✅ EXISTS
│   │   ├── AuthSignup.jsx             ✅ EXISTS
│   │   ├── dashboards/
│   │   │   ├── VolunteerDashboard.jsx 🔜 NEXT
│   │   │   ├── OrganizerDashboard.jsx 🔜 NEXT
│   │   │   ├── NGODashboard.jsx       🔜 NEXT
│   │   │   └── AdminDashboard.jsx     🔜 NEXT
│   │   └── profile/
│   │       └── ProfilePage.jsx        🔜 NEXT - Unified profile page
│   ├── styles/
│   │   ├── site.css                   ✅ EXISTS
│   │   ├── header.css                 🔜 NEXT
│   │   ├── sidebar.css                🔜 NEXT
│   │   └── dashboard.css              🔜 NEXT
│   ├── utils/
│   │   └── api.js                     ✅ UPDATED
│   ├── App.jsx                        ✅ EXISTS - needs AuthProvider
│   └── main.jsx                       ✅ EXISTS
│
└── Documentation/
    ├── PROJECT_STATUS.md              ✅ EXISTS
    ├── DATABASE_SETUP.md              ✅ EXISTS
    └── ROLE_BASED_SYSTEM.md           ✅ THIS FILE
```

---

## 🎨 YouTube-Like Layout Structure

### Components to Create:

#### 1. **Header.jsx** ✅ CREATED
- Top navigation bar
- Search functionality
- Notifications icon
- Profile dropdown with user info and role badge

#### 2. **Sidebar.jsx** (Create Next)

```jsx
// src/components/layout/Sidebar.jsx
import React from 'react'
import { useAuth } from '../../context/AuthContext'
import '../styles/sidebar.css'

const menuItems = {
  Volunteer: [
    { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
    { icon: '📅', label: 'Browse Events', path: '/events' },
    { icon: '📝', label: 'My Registrations', path: '/my-registrations' },
    { icon: '✅', label: 'My Attendance', path: '/my-attendance' },
    { icon: '🏆', label: 'Certificates', path: '/certificates' },
    { icon: '👤', label: 'Profile', path: '/profile' },
  ],
  Organizer: [
    { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
    { icon: '➕', label: 'Create Event', path: '/create-event' },
    { icon: '📋', label: 'My Events', path: '/my-events' },
    { icon: '👥', label: 'Volunteers', path: '/volunteers' },
    { icon: '📊', label: 'Reports', path: '/reports' },
    { icon: '👤', label: 'Profile', path: '/profile' },
  ],
  NGO: [
    { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
    { icon: '➕', label: 'Post Opportunity', path: '/create-event' },
    { icon: '📋', label: 'Our Events', path: '/my-events' },
    { icon: '👥', label: 'Volunteer Network', path: '/volunteers' },
    { icon: '📈', label: 'Analytics', path: '/analytics' },
    { icon: '🤝', label: 'Partnerships', path: '/partnerships' },
    { icon: '👤', label: 'Profile', path: '/profile' },
  ],
  Admin: [
    { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
    { icon: '👥', label: 'Manage Users', path: '/users' },
    { icon: '🏢', label: 'NGO Approvals', path: '/ngo-approvals' },
    { icon: '📅', label: 'Manage Events', path: '/events' },
    { icon: '📊', label: 'Platform Analytics', path: '/analytics' },
    { icon: '⚙️', label: 'Settings', path: '/settings' },
    { icon: '👤', label: 'Profile', path: '/profile' },
  ]
}

export default function Sidebar({ isOpen, onNavigate, currentPath }) {
  const { user } = useAuth()
  const items = menuItems[user?.role] || menuItems.Volunteer

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : 'collapsed'}`}>
      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.path}
            className={`sidebar-item ${currentPath === item.path ? 'active' : ''}`}
            onClick={() => onNavigate(item.path)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {isOpen && <span className="sidebar-label">{item.label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  )
}
```

#### 3. **MainLayout.jsx** (Create Next)

```jsx
// src/components/layout/MainLayout.jsx
import React, { useState } from 'react'
import Header from './Header'
import Sidebar from './Sidebar'

export default function MainLayout({ children, currentPath, onNavigate }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)

  return (
    <div className="app-layout">
      <Header onMenuClick={toggleSidebar} />
      <div className="app-body">
        <Sidebar 
          isOpen={sidebarOpen} 
          onNavigate={onNavigate}
          currentPath={currentPath}
        />
        <main className={`app-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

## 🎨 CSS Styles

### header.css (Create Next)

```css
/* src/styles/header.css */
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-button {
  background: transparent;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  color: #374151;
  transition: background 0.2s;
}

.menu-button:hover {
  background: #f3f4f6;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 20px;
  color: #10b981;
}

.header-center {
  flex: 1;
  max-width: 600px;
  margin: 0 40px;
}

.search-container {
  display: flex;
  align-items: center;
  border: 1px solid #d1d5db;
  border-radius: 24px;
  overflow: hidden;
}

.search-input {
  flex: 1;
  border: none;
  padding: 10px 16px;
  font-size: 14px;
  outline: none;
}

.search-button {
  background: #f9fafb;
  border: none;
  padding: 0 20px;
  height: 40px;
  cursor: pointer;
  color: #6b7280;
  border-left: 1px solid #d1d5db;
}

.search-button:hover {
  background: #f3f4f6;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button {
  position: relative;
  background: transparent;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  color: #374151;
  transition: background 0.2s;
}

.icon-button:hover {
  background: #f3f4f6;
}

.notification-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 10px;
  font-weight: 600;
}

.profile-menu {
  position: relative;
}

.profile-button {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
}

.profile-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-dropdown {
  position: absolute;
  top: 48px;
  right: 0;
  width: 280px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 1000;
}

.profile-dropdown-header {
  padding: 16px;
  display: flex;
  gap: 12px;
}

.profile-dropdown-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-dropdown-name {
  font-weight: 600;
  font-size: 14px;
  color: #111827;
  margin-bottom: 2px;
}

.profile-dropdown-email {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 6px;
}

.role-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.role-volunteer {
  background: #dbeafe;
  color: #1e40af;
}

.role-organizer {
  background: #fce7f3;
  color: #9f1239;
}

.role-ngo {
  background: #fef3c7;
  color: #92400e;
}

.role-admin {
  background: #ddd6fe;
  color: #5b21b6;
}

.profile-dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 8px 0;
}

.profile-dropdown-item {
  width: 100%;
  background: transparent;
  border: none;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
  text-align: left;
  transition: background 0.2s;
}

.profile-dropdown-item:hover {
  background: #f9fafb;
}

.profile-dropdown-item svg {
  color: #6b7280;
}

@media (max-width: 768px) {
  .header-center {
    display: none;
  }
}
```

### sidebar.css (Create Next)

```css
/* src/styles/sidebar.css */
.app-sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  width: 240px;
  background: white;
  border-right: 1px solid #e5e7eb;
  transition: width 0.3s ease;
  overflow-y: auto;
  z-index: 50;
}

.app-sidebar.collapsed {
  width: 72px;
}

.sidebar-nav {
  padding: 8px 0;
}

.sidebar-item {
  width: 100%;
  background: transparent;
  border: none;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
  text-align: left;
  transition: background 0.2s;
  position: relative;
}

.sidebar-item:hover {
  background: #f9fafb;
}

.sidebar-item.active {
  background: #ecfdf5;
  color: #10b981;
  font-weight: 600;
}

.sidebar-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: #10b981;
}

.sidebar-icon {
  font-size: 20px;
  min-width: 20px;
  text-align: center;
}

.app-sidebar.collapsed .sidebar-label {
  display: none;
}

@media (max-width: 768px) {
  .app-sidebar {
    transform: translateX(-100%);
  }
  
  .app-sidebar.open {
    transform: translateX(0);
  }
}
```

### dashboard.css (Create Next)

```css
/* src/styles/dashboard.css */
.app-layout {
  min-height: 100vh;
  background: #f9fafb;
}

.app-body {
  display: flex;
  padding-top: 60px;
}

.app-main {
  flex: 1;
  margin-left: 240px;
  padding: 24px;
  min-height: calc(100vh - 60px);
  transition: margin-left 0.3s ease;
}

.app-main.sidebar-collapsed {
  margin-left: 72px;
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-title {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.dashboard-subtitle {
  font-size: 16px;
  color: #6b7280;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
}

.stat-change {
  font-size: 13px;
  color: #10b981;
  margin-top: 4px;
}

.content-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .app-main {
    margin-left: 0;
    padding: 16px;
  }
}
```

---

## 🔄 Next Steps to Complete

### 1. Update main.jsx to include AuthProvider

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
```

### 2. Restart Backend Server

```bash
cd backend
npm start
```

Server will load new routes and middleware.

### 3. Test the New System

**Test Profile API:**
```bash
# Login first
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aisha.khan@vignan.edu","password":"password123"}'

# Use token to get dashboard
curl http://localhost:4000/api/profile/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🎯 Summary of What's Been Created

✅ **Backend:**
- Enhanced User model with role-specific fields
- Role-based authorization middleware
- Profile management controller & routes
- Updated auth controller with profile data
- Server configured with new routes

✅ **Frontend:**
- Auth Context for managing user state & role
- Enhanced API client with profile endpoints
- Header component with profile dropdown
- Sidebar component structure (in docs)
- Layout structure (in docs)

🔜 **Still TODO:**
- Create 4 dashboard pages (Volunteer, Organizer, NGO, Admin)
- Implement routing with protected routes
- Add CSS files for layout
- Create profile page
- Build role-specific features

---

**Continue building the dashboards and let me know which role to implement first!**
