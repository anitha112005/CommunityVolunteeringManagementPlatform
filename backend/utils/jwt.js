import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_long_secret'

export function authenticate(req, res, next) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'Missing auth header' })
  const token = auth.split(' ')[1]
  try {
    const data = jwt.verify(token, JWT_SECRET)
    req.userId = data.id
    req.userRole = data.role
    req.user = { id: data.id, role: data.role } // Add req.user for consistency
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Export as authMiddleware as well for consistency
export const authMiddleware = authenticate

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}
