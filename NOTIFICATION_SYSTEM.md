# Notification System Implementation

## Overview
Implemented a complete notification system for volunteers to receive real-time updates about:
1. **New events** organized by organizers
2. **Registration status** (approved/rejected) from organizers

## Backend Changes

### 1. New Notification Model (`backend/models/Notification.js`)
```javascript
{
  userId: ObjectId (ref: User),
  type: enum ['new_event', 'registration_approved', 'registration_rejected', 'event_reminder', 'event_cancelled'],
  title: String,
  message: String,
  eventId: ObjectId (ref: Event),
  registrationId: ObjectId (ref: Registration),
  read: Boolean (default: false),
  createdAt: Date
}
```

### 2. Notification Controller (`backend/controllers/notificationController.js`)
**Endpoints:**
- `getNotifications()` - Get all notifications for logged-in user
- `getUnreadCount()` - Get count of unread notifications
- `markAsRead(notificationId)` - Mark specific notification as read
- `markAllAsRead()` - Mark all notifications as read
- `deleteNotification(notificationId)` - Delete a notification
- `createNotification(data)` - Helper function to create notifications

### 3. Notification Routes (`backend/routes/notifications.js`)
```
GET    /api/notifications              - Get all notifications
GET    /api/notifications/unread-count - Get unread count
PUT    /api/notifications/mark-all-read - Mark all as read
PUT    /api/notifications/:id/read     - Mark one as read
DELETE /api/notifications/:id          - Delete notification
```

### 4. Updated Registration Controller
**When organizer approves/rejects registration:**
- Creates notification for volunteer
- Notification includes event title and approval status
- Type: `registration_approved` or `registration_rejected`

### 5. Updated Event Controller
**When organizer creates new event:**
- Creates notification for ALL volunteers
- Notification includes event title
- Type: `new_event`

### 6. Updated server.js
- Added notification routes: `app.use('/api/notifications', notificationRoutes)`

## Frontend Changes

### 1. New Notifications Page (`src/pages/Notifications.jsx`)
**Features:**
- ✅ List all notifications (sorted by newest first)
- ✅ Filter tabs: All, Unread, Read
- ✅ Click notification to navigate to event
- ✅ Auto-mark as read when clicked
- ✅ "Mark all as read" button
- ✅ Delete individual notifications
- ✅ Empty state messages
- ✅ Real-time relative timestamps (e.g., "2 mins ago")
- ✅ Visual indicators for unread notifications (green background + dot)
- ✅ Event icons based on notification type:
  - 🎉 New event
  - ✅ Registration approved
  - ❌ Registration rejected
  - ⏰ Event reminder
  - 🚫 Event cancelled

### 2. Updated Header Component (`src/components/Header.jsx`)
**Changes:**
- ✅ Notification bell icon (only visible for Volunteers)
- ✅ Real-time unread count badge
- ✅ Badge only shows when count > 0 (no hardcoded "3")
- ✅ Click bell to navigate to `/notifications`
- ✅ Auto-refresh count every 30 seconds
- ✅ Fetches count on component mount

### 3. Updated App.jsx
- Added Notifications route: `/notifications` (Volunteer-only)
- Imported Notifications component

## User Flow

### For Volunteers:

#### Scenario 1: New Event Created
1. Organizer creates a new event
2. Notification automatically sent to ALL volunteers
3. Volunteer sees notification count badge increase (e.g., 1, 2, 3)
4. Click bell icon → Navigate to Notifications page
5. See notification: "🎉 New Event Available - A new event 'Beach Cleanup' has been organized"
6. Click notification → Navigate to event details
7. Notification marked as read automatically

#### Scenario 2: Registration Approved
1. Volunteer registers for an event (status: pending)
2. Organizer approves registration
3. Notification automatically sent to volunteer
4. Volunteer sees notification count badge increase
5. Click bell icon → See notification: "✅ Registration Approved - Your registration for 'Beach Cleanup' has been approved!"
6. Click notification → Navigate to event details
7. Can proceed to attend the event

#### Scenario 3: Registration Rejected
1. Volunteer registers for an event
2. Organizer rejects registration
3. Notification automatically sent to volunteer
4. See notification: "❌ Registration Rejected - Your registration for 'Beach Cleanup' has been rejected."
5. Volunteer can try registering for other events

### For Organizers:
- **No notification bell** displayed (feature is volunteer-only)
- Focus on managing events and approving registrations

## Technical Implementation

### Notification Creation Triggers

**1. Event Creation:**
```javascript
// In eventController.js createEvent()
const volunteers = await User.find({ role: 'Volunteer' })
volunteers.forEach(volunteer => {
  createNotification({
    userId: volunteer._id,
    type: 'new_event',
    title: '🎉 New Event Available',
    message: `A new event "${event.title}" has been organized`,
    eventId: event._id
  })
})
```

**2. Registration Approval/Rejection:**
```javascript
// In registrationController.js updateRegistrationStatus()
createNotification({
  userId: registration.user,
  type: status === 'approved' ? 'registration_approved' : 'registration_rejected',
  title: status === 'approved' ? '✅ Registration Approved' : '❌ Registration Rejected',
  message: `Your registration for "${event.title}" has been ${status}`,
  eventId: event._id,
  registrationId: registration._id
})
```

### Real-time Features
- Unread count refreshes every 30 seconds
- Notifications auto-marked as read when clicked
- Hover effects on notification cards
- Smooth transitions and animations

## Database Indexes
```javascript
// For performance optimization
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 })
```

## Testing Checklist

### Test 1: New Event Notification
- [ ] Login as Organizer
- [ ] Create a new event
- [ ] Login as Volunteer
- [ ] Check notification bell (should show count)
- [ ] Click bell → See "New Event Available" notification
- [ ] Click notification → Navigate to event details

### Test 2: Registration Approval
- [ ] Login as Volunteer
- [ ] Register for an event
- [ ] Login as Organizer (event owner)
- [ ] Go to Manage Volunteers
- [ ] Approve the registration
- [ ] Login back as Volunteer
- [ ] See notification: "Registration Approved"

### Test 3: Registration Rejection
- [ ] Same as Test 2, but reject instead
- [ ] See notification: "Registration Rejected"

### Test 4: Mark as Read
- [ ] Click on an unread notification
- [ ] Verify background changes from green to white
- [ ] Verify green dot disappears
- [ ] Verify count badge decreases

### Test 5: Mark All as Read
- [ ] Have multiple unread notifications
- [ ] Click "Mark all as read" button
- [ ] Verify all notifications marked as read
- [ ] Verify count badge shows 0 or disappears

### Test 6: Delete Notification
- [ ] Click X button on any notification
- [ ] Verify notification removed from list
- [ ] Verify count updates if it was unread

### Test 7: Filter Tabs
- [ ] Click "All" tab → See all notifications
- [ ] Click "Unread" tab → See only unread
- [ ] Click "Read" tab → See only read

### Test 8: Empty States
- [ ] With no notifications → See "No notifications" message
- [ ] Filter to "Unread" with none → See "You're all caught up!"
- [ ] Filter to "Read" with none → See "No read notifications yet"

## Future Enhancements
1. Real-time updates using WebSockets
2. Push notifications (browser notifications API)
3. Email notifications
4. Notification preferences/settings
5. Batch notifications (daily digest)
6. Event reminders (24 hours before event)
7. Event cancellation notifications
8. Certificate issued notifications
