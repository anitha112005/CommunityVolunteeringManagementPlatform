/**
 * Role-based authorization middleware
 * Checks if authenticated user has the required role(s)
 */

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.userId || !req.userRole) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ 
        error: 'Access denied', 
        message: `This action requires one of these roles: ${allowedRoles.join(', ')}. Your role: ${req.userRole}` 
      })
    }

    next()
  }
}

/**
 * Check if user is Admin
 */
export const requireAdmin = authorizeRoles('Admin')

/**
 * Check if user is Organizer or NGO (can create events)
 */
export const requireEventCreator = authorizeRoles('Organizer', 'NGO', 'Admin')

/**
 * Check if user is Volunteer
 */
export const requireVolunteer = authorizeRoles('Volunteer')

/**
 * Check if user is Admin or the resource owner
 */
export function requireOwnerOrAdmin(req, res, next) {
  const resourceOwnerId = req.params.userId || req.body.userId
  
  if (req.userRole === 'Admin' || req.userId === resourceOwnerId) {
    return next()
  }
  
  return res.status(403).json({ 
    error: 'Access denied', 
    message: 'You can only access your own resources' 
  })
}
