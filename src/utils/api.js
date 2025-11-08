const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api'

async function request(path, opts = {}) {
  const token = localStorage.getItem('cvmp_token')
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(API_BASE + path, { ...opts, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw data
  return data
}

// Generic HTTP methods
export async function get(path) {
  return request(path, { method: 'GET' })
}

export async function post(path, body) {
  const options = { method: 'POST' }
  if (body !== undefined && body !== null) {
    options.body = JSON.stringify(body)
  }
  return request(path, options)
}

export async function put(path, body) {
  return request(path, { method: 'PUT', body: JSON.stringify(body) })
}

export async function del(path) {
  return request(path, { method: 'DELETE' })
}

export async function login(emailOrUsername, password) {
  // Detect if it's an email or username
  const isEmail = emailOrUsername.includes('@')
  const body = isEmail 
    ? { email: emailOrUsername, password }
    : { username: emailOrUsername, password }
  
  return request('/auth/login', { method: 'POST', body: JSON.stringify(body) })
}

export async function register(name, email, password, role = 'Volunteer', registrationNumber = null) {
  const body = { name, email, password, role }
  if (registrationNumber) {
    body.registrationNumber = registrationNumber
  }
  return request('/auth/register', { method: 'POST', body: JSON.stringify(body) })
}

export async function me() {
  return request('/auth/me')
}

export async function getDashboard() {
  return request('/profile/dashboard')
}

export async function getProfile(userId) {
  return request(`/profile/${userId}`)
}

export async function updateProfile(userId, data) {
  return request(`/profile/${userId}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function uploadPhoto(photoUrl) {
  return request('/profile/photo', { method: 'POST', body: JSON.stringify({ photoUrl }) })
}

export async function listEvents() {
  return request('/events')
}

export async function getEvent(eventId) {
  return request(`/events/${eventId}`)
}

export async function createEvent(eventData) {
  return request('/events', { method: 'POST', body: JSON.stringify(eventData) })
}

export async function updateEvent(eventId, eventData) {
  return request(`/events/${eventId}`, { method: 'PUT', body: JSON.stringify(eventData) })
}

export async function deleteEvent(eventId) {
  return request(`/events/${eventId}`, { method: 'DELETE' })
}

// Registration APIs
export async function registerForEvent(eventId, notes = '') {
  return request(`/registrations/events/${eventId}/register`, { 
    method: 'POST', 
    body: JSON.stringify({ notes }) 
  })
}

export async function getMyRegistrations() {
  return request('/registrations/my-registrations')
}

export async function getEventRegistrations(eventId) {
  return request(`/registrations/events/${eventId}`)
}

export async function updateRegistrationStatus(registrationId, status) {
  return request(`/registrations/${registrationId}/status`, { 
    method: 'PUT', 
    body: JSON.stringify({ status }) 
  })
}

export async function cancelRegistration(registrationId) {
  return request(`/registrations/${registrationId}/cancel`, { method: 'PUT' })
}

export default { 
  get,
  post,
  put,
  del,
  login, 
  register, 
  me, 
  getDashboard,
  getProfile,
  updateProfile,
  uploadPhoto,
  listEvents, 
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  updateRegistrationStatus,
  cancelRegistration
}
