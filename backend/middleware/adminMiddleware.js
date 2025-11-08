// Middleware to check if user is an admin
export function isAdmin(req, res, next) {
  try {
    // Check if user exists and is authenticated
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please login to access this resource'
      });
    }

    // Check if user is admin
    if (req.user.userType !== 'admin') {
      console.log(`⚠️ Unauthorized admin access attempt by: ${req.user.name} (${req.user.userType})`);
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin privileges required to access this resource'
      });
    }

    console.log(`✅ Admin access granted: ${req.user.name}`);
    next();
  } catch (error) {
    console.error('❌ Error in admin middleware:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Middleware to check if user has elevated privileges (admin or moderator)
export function isElevatedUser(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required'
      });
    }

    const elevatedRoles = ['admin', 'moderator'];
    if (!elevatedRoles.includes(req.user.userType)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Elevated privileges required'
      });
    }

    next();
  } catch (error) {
    console.error('❌ Error in elevated user middleware:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
