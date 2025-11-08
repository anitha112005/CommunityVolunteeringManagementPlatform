# CVMP - Role-Based Routing System

## 🎉 Complete Implementation

The CVMP platform now has a **full role-based routing system** with YouTube-like UI! 

## 🚀 Routes Structure

### Public Routes
- `/` or `/landing` - Landing page with hero, about, events preview
- `/login` - Login page (redirects to `/dashboard` after success)
- `/signup` - Registration page (choose role: Volunteer, Organizer, NGO)

### Protected Routes (Requires Authentication)
All protected routes use the **MainLayout** component (Header + Sidebar + Content)

#### Common Routes (All Roles)
- `/dashboard` - Role-specific dashboard (auto-routes based on user role)
- `/profile` - User profile page with edit capabilities
- `/events` - Browse all available events

#### Volunteer Routes (Role: Volunteer)
- `/my-registrations` - View event registrations
- `/attendance` - QR code check-in for events
- `/certificates` - View and download certificates

#### Organizer/NGO Routes (Roles: Organizer, NGO, Admin)
- `/create-event` - Post new volunteering opportunities
- `/my-events` - Manage created events
- `/volunteers` - Manage volunteer registrations

#### NGO/Admin Routes (Roles: NGO, Admin)
- `/analytics` - View detailed impact analytics

#### Admin Only Routes (Role: Admin)
- `/users` - Manage all platform users
- `/ngo-approvals` - Approve or reject NGO accounts
- `/settings` - System configuration

## 📂 New Files Created

### Components
- `src/components/ProtectedRoute.jsx` - Route protection with role checking
- `src/components/Sidebar.jsx` - Role-based navigation sidebar
- `src/components/MainLayout.jsx` - YouTube-like layout wrapper
- `src/components/Header.jsx` - Top navigation with profile dropdown

### Pages (Dashboards)
- `src/pages/VolunteerDashboard.jsx` - Volunteer home dashboard
- `src/pages/OrganizerDashboard.jsx` - Organizer management dashboard
- `src/pages/NGODashboard.jsx` - NGO dashboard with approval status
- `src/pages/AdminDashboard.jsx` - Admin control panel
- `src/pages/ProfilePage.jsx` - User profile with edit functionality

### Styles
- `src/styles/header.css` - Header styling (300+ lines)
- `src/styles/sidebar.css` - Sidebar with role badges
- `src/styles/mainlayout.css` - Layout container styles
- `src/styles/dashboard.css` - Reusable dashboard components (150+ lines)

## 🎨 Features

### Authentication Flow
1. User visits landing page → clicks "Join as Volunteer" or "Register Your NGO"
2. Signup with role selection → Account created with JWT token
3. Auto-redirect to `/dashboard` → See role-specific dashboard
4. Header shows profile photo, name, role badge

### Role-Based Access
- **ProtectedRoute** checks authentication and role permissions
- Invalid role access redirects to appropriate dashboard
- NGO accounts with "pending" status see approval banner

### YouTube-Like UI
- **Fixed Header** (56px height) - Logo, search, notifications, profile dropdown
- **Collapsible Sidebar** (240px/72px) - Role-based menu items with icons
- **Main Content Area** - Responsive with padding
- **Smooth animations** - Hover effects, transitions

### Dashboard Components
- **Stats Grid** - 4-column responsive stat cards
- **Section Cards** - Event lists, activity feed, quick actions
- **Empty States** - Friendly placeholders when no data
- **Event Cards** - Mini cards with status badges

## 🔐 Role Capabilities

### Volunteer
- Browse and register for events
- Track attendance and hours
- View certificates
- Update skills and interests

### Organizer
- Create and manage events
- Approve volunteer registrations
- Track volunteer attendance
- View event reports

### NGO
- Post volunteering opportunities (after admin approval)
- Manage multiple events
- View impact analytics
- Track volunteer engagement

### Admin
- Manage all users (CRUD operations)
- Approve or reject NGO accounts
- Moderate events and content
- View platform-wide analytics
- Configure system settings

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite + React Router v7
- **State**: Context API (AuthContext)
- **Backend**: Node.js + Express + MongoDB Atlas
- **Auth**: JWT tokens + bcrypt password hashing
- **Styling**: Custom CSS with YouTube-inspired design

## 🚀 Running the Application

### Backend
```bash
cd backend
npm install
npm start  # Runs on http://localhost:4000
```

### Frontend
```bash
npm install
npm run dev  # Runs on http://localhost:5175
```

## 📝 Next Steps

To fully implement the platform, you can now:

1. **Build Event Creation Form** - `/create-event` page with full event details
2. **Implement Registration System** - Allow volunteers to register for events
3. **QR Code Attendance** - Generate QR codes and scan for check-in
4. **NGO Approval Workflow** - Admin page to approve/reject NGO accounts
5. **Analytics Dashboard** - Charts and graphs for impact metrics
6. **Certificate Generation** - Auto-generate PDF certificates
7. **Notifications System** - Real-time updates for users
8. **File Upload** - Profile photos and event images

## 🎯 Key Files to Understand

### Routing Logic
- `src/App.jsx` - All route definitions
- `src/main.jsx` - BrowserRouter + AuthProvider setup

### Authentication
- `src/context/AuthContext.jsx` - Global auth state
- `backend/middleware/authMiddleware.js` - JWT verification
- `backend/middleware/roleMiddleware.js` - Role-based permissions

### Layout System
- `src/components/MainLayout.jsx` - Wrapper for protected pages
- `src/components/Header.jsx` - Top navigation
- `src/components/Sidebar.jsx` - Side navigation

## 💡 Tips

- Use `useAuth()` hook to access user data in any component
- Check `user.role` to conditionally render content
- Use `hasRole(['Volunteer', 'Admin'])` for multi-role checks
- Protected routes automatically redirect unauthenticated users to `/login`

## 📞 Support

For questions or issues, contact the CVMP development team or check the backend logs.

---

**Built with ❤️ by Vignan University CVMP Team**
