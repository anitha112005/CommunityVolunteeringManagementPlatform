// Registration Number Validation Service
// This service validates student registration numbers against university records

// Mock database of valid registration numbers
// In production, this would connect to your university's student database
const validRegistrationNumbers = new Set([
  '231FA04534',
  '231FA04535',
  '231FA04536',
  '221FA04001',
  '221FA04002',
  '211FA04100',
  '211FA04101',
  // Add more valid registration numbers here
])

/**
 * Validates registration number format
 * Format: 10 characters with at least 3 numbers and 2 letters
 * Example: 231FA04534
 */
export function validateRegistrationFormat(regNumber) {
  if (!regNumber || typeof regNumber !== 'string') {
    return { valid: false, error: 'Registration number is required' }
  }

  const cleaned = regNumber.trim().toUpperCase()

  // Check length
  if (cleaned.length !== 10) {
    return { valid: false, error: 'Registration number must be exactly 10 characters' }
  }

  // Count numbers and letters
  const numbers = (cleaned.match(/\d/g) || []).length
  const letters = (cleaned.match(/[A-Z]/g) || []).length

  if (numbers < 3) {
    return { valid: false, error: 'Registration number must contain at least 3 numbers' }
  }

  if (letters < 2) {
    return { valid: false, error: 'Registration number must contain at least 2 letters' }
  }

  // Check for invalid characters
  if (!/^[A-Z0-9]+$/.test(cleaned)) {
    return { valid: false, error: 'Registration number can only contain letters and numbers' }
  }

  return { valid: true, registrationNumber: cleaned }
}

/**
 * Checks if registration number exists in university database
 * In production, this would query the university's student information system
 */
export function isRegistrationNumberValid(regNumber) {
  const cleaned = regNumber.trim().toUpperCase()
  return validRegistrationNumbers.has(cleaned)
}

/**
 * Extracts academic year from registration number
 * Format: First 2 digits represent the year (e.g., 23 = 2023)
 */
export function extractAcademicYear(regNumber) {
  const yearPrefix = regNumber.substring(0, 2)
  const year = parseInt(yearPrefix, 10)
  
  if (isNaN(year)) return 1
  
  const currentYear = new Date().getFullYear() % 100
  const yearsDiff = currentYear - year
  
  // Calculate current year (1-5)
  const academicYear = Math.min(Math.max(yearsDiff + 1, 1), 5)
  return academicYear
}

/**
 * Adds a registration number to the valid set
 * This is for testing purposes - in production, sync with university DB
 */
export function addValidRegistrationNumber(regNumber) {
  const cleaned = regNumber.trim().toUpperCase()
  validRegistrationNumbers.add(cleaned)
  return true
}

/**
 * Complete validation function
 */
export function validateStudentRegistration(regNumber) {
  // First check format
  const formatCheck = validateRegistrationFormat(regNumber)
  if (!formatCheck.valid) {
    return formatCheck
  }

  const cleanedNumber = formatCheck.registrationNumber

  // Check if registration number exists in university database
  if (!isRegistrationNumberValid(cleanedNumber)) {
    return { 
      valid: false, 
      error: 'Registration number not found in university records. Please contact administration.' 
    }
  }

  // Extract academic year
  const currentYear = extractAcademicYear(cleanedNumber)

  return {
    valid: true,
    registrationNumber: cleanedNumber,
    currentYear,
    academicYearStart: new Date()
  }
}

export default {
  validateRegistrationFormat,
  isRegistrationNumberValid,
  extractAcademicYear,
  validateStudentRegistration,
  addValidRegistrationNumber
}
