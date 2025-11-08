import Notification from '../models/Notification.js'
import User from '../models/User.js'
import Event from '../models/Event.js'

// Get all notifications for a user
export async function getNotifications(req, res) {
  try {
    const userId = req.user.id
    
    const notifications = await Notification.find({ recipientId: userId })
      .populate('senderId', 'name profilePhoto organizationName ngoName')
      .populate('relatedEventId', 'title dateStart location')
      .sort({ createdAt: -1 })
      .limit(50)
    
    res.json({ notifications })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    res.status(500).json({ error: 'Failed to fetch notifications' })
  }
}

// Get unread notification count
export async function getUnreadCount(req, res) {
  try {
    const userId = req.user.id
    
    const count = await Notification.countDocuments({ 
      recipientId: userId, 
      isRead: false 
    })
    
    res.json({ count })
  } catch (error) {
    console.error('Error fetching unread count:', error)
    res.status(500).json({ error: 'Failed to fetch unread count' })
  }
}

// Mark notification as read
export async function markAsRead(req, res) {
  try {
    const { notificationId } = req.params
    const userId = req.user.id
    
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipientId: userId },
      { isRead: true },
      { new: true }
    )
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' })
    }
    
    res.json({ notification })
  } catch (error) {
    console.error('Error marking notification as read:', error)
    res.status(500).json({ error: 'Failed to mark notification as read' })
  }
}

// Mark all notifications as read
export async function markAllAsRead(req, res) {
  try {
    const userId = req.user.id
    
    await Notification.updateMany(
      { recipientId: userId, isRead: false },
      { isRead: true }
    )
    
    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    res.status(500).json({ error: 'Failed to mark all notifications as read' })
  }
}

// Delete a notification
export async function deleteNotification(req, res) {
  try {
    const { notificationId } = req.params
    const userId = req.user.id
    
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      recipientId: userId
    })
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' })
    }
    
    res.json({ message: 'Notification deleted' })
  } catch (error) {
    console.error('Error deleting notification:', error)
    res.status(500).json({ error: 'Failed to delete notification' })
  }
}

// Helper function to create notification when volunteer registers
export async function createRegistrationNotification(volunteerId, eventId, organizerId) {
  try {
    const volunteer = await User.findById(volunteerId).select('name')
    const event = await Event.findById(eventId).select('title')
    
    if (!volunteer || !event) return
    
    const notification = await Notification.create({
      recipientId: organizerId,
      senderId: volunteerId,
      type: 'EVENT_REGISTERED',
      title: 'New Volunteer Registration',
      content: `📥 New Volunteer Registration: ${volunteer.name} has registered for your event "${event.title}".`,
      relatedEventId: eventId
    })
    
    return notification
  } catch (error) {
    console.error('Error creating registration notification:', error)
    throw error
  }
}

// Helper function to create notification when organizer approves volunteer
export async function createApprovalNotification(volunteerId, eventId, organizerId, registrationId) {
  try {
    const organizer = await User.findById(organizerId).select('name organizationName ngoName')
    const event = await Event.findById(eventId).select('title')
    
    if (!organizer || !event) return
    
    const organizerName = organizer.organizationName || organizer.ngoName || organizer.name
    
    const notification = await Notification.create({
      recipientId: volunteerId,
      senderId: organizerId,
      type: 'REGISTRATION_APPROVED',
      title: 'Registration Approved!',
      content: `🎉 Registration Approved! You have been approved by ${organizerName} for the event "${event.title}".`,
      relatedEventId: eventId,
      registrationId: registrationId
    })
    
    return notification
  } catch (error) {
    console.error('Error creating approval notification:', error)
    throw error
  }
}

// Helper function to create notification when organizer rejects volunteer
export async function createRejectionNotification(volunteerId, eventId, organizerId, registrationId) {
  try {
    const organizer = await User.findById(organizerId).select('name organizationName ngoName')
    const event = await Event.findById(eventId).select('title')
    
    if (!organizer || !event) return
    
    const organizerName = organizer.organizationName || organizer.ngoName || organizer.name
    
    const notification = await Notification.create({
      recipientId: volunteerId,
      senderId: organizerId,
      type: 'REGISTRATION_REJECTED',
      title: 'Registration Update',
      content: `❌ Your registration for "${event.title}" has been declined by ${organizerName}.`,
      relatedEventId: eventId,
      registrationId: registrationId
    })
    
    return notification
  } catch (error) {
    console.error('Error creating rejection notification:', error)
    throw error
  }
}

// Generic helper function to create notifications (for backward compatibility)
export async function createNotification(notificationData) {
  try {
    const { userId, recipientId, type, title, message, content, eventId, relatedEventId } = notificationData
    
    const notification = await Notification.create({
      recipientId: recipientId || userId, // Support both field names
      type: type || 'NEW_EVENT',
      title: title || 'New Notification',
      content: content || message || 'You have a new notification',
      relatedEventId: relatedEventId || eventId
    })
    
    return notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}
