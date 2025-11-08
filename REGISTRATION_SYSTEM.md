# Student Registration Number Validation System

## Overview
This system validates student registration numbers for volunteer account creation. Only students with valid registration numbers in the university database can create volunteer accounts.

## Registration Number Format

**Format:** `231FA04534`
- **Length:** Exactly 10 characters
- **Composition:** 
  - At least 3 numbers
  - At least 2 letters
  - Only alphanumeric characters (A-Z, 0-9)

**Pattern Examples:**
- `231FA04534` ✅ Valid
- `221CS12345` ✅ Valid
- `211EC67890` ✅ Valid
- `123456789A` ❌ Invalid (only 1 letter)
- `ABCD123456` ❌ Invalid (wrong pattern)
- `231FA0453` ❌ Invalid (only 9 characters)

## Academic Year Auto-Increment

The system automatically updates a student's current year after one academic year:

- Registration starts at Year 1
- After 365 days, automatically moves to Year 2
- Continues until Year 5 (final year)
- Updates happen daily at midnight via cron job
- Also updates on each login

## How It Works

### 1. Signup Process (Volunteer)
```javascript
// Student enters registration number
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Volunteer",
  "registrationNumber": "231FA04534"
}
```

### 2. Backend Validation
1. **Format Check:** Validates length, character composition
2. **Database Check:** Verifies registration number exists in university records
3. **Duplicate Check:** Ensures registration number not already used
4. **Year Calculation:** Extracts year from registration number prefix

### 3. Year Update (Automatic)
- **Cron Job:** Runs daily at 00:00 to check all volunteers
- **Login Update:** Updates on each login
- **Calculation:** Compares current date with `academicYearStart`

## Test Registration Numbers

Use these registration numbers for testing:

### 2023 Batch (Year 1)
- 231FA04534
- 231FA04535
- 231FA04536
- 231CS12345
- 231EC67890

### 2022 Batch (Year 2)
- 221FA04001
- 221FA04002
- 221CS22334

### 2021 Batch (Year 3)
- 211FA04100
- 211FA04101
- 211CS55667

### 2020 Batch (Year 4)
- 201FA03999
- 201CS99887

## Adding New Registration Numbers

### Method 1: Add to Seed File
Edit `backend/seed/seedRegistrations.js`:
```javascript
const testRegistrationNumbers = [
  '231FA04534',
  '231FA04535',
  // Add your new registration numbers here
  '231FA04999',
]
```

### Method 2: Programmatically
```javascript
import { addValidRegistrationNumber } from './utils/registrationValidator.js'

addValidRegistrationNumber('231FA04999')
```

### Method 3: Production Integration
In production, replace the `isRegistrationNumberValid()` function in `registrationValidator.js` to query your actual university student database.

## User Model Fields (Volunteer)

```javascript
{
  registrationNumber: String,      // e.g., "231FA04534"
  currentYear: Number,              // 1-5
  academicYearStart: Date,          // Date when year started
  skills: [String],
  interests: [String],
  totalHours: Number,
  eventsAttended: [ObjectId]
}
```

## Error Messages

| Error | Meaning |
|-------|---------|
| "Registration number is required for volunteers" | Field is empty |
| "Must be exactly 10 characters" | Length validation failed |
| "Must contain at least 3 numbers" | Not enough numeric characters |
| "Must contain at least 2 letters" | Not enough alphabetic characters |
| "Only letters and numbers allowed" | Contains special characters |
| "Format should be like: 231FA04534" | Pattern doesn't match expected format |
| "Registration number not found in university records" | Not in valid registration database |
| "Registration number already registered" | Another user already used this registration number |

## Security Features

1. **Case Insensitive:** All registration numbers converted to uppercase
2. **Trim Whitespace:** Removes leading/trailing spaces
3. **Duplicate Prevention:** Checks if registration number already used
4. **University Validation:** Verifies against university database
5. **Role Restriction:** Only required for Volunteer role

## API Endpoints

### Register Volunteer
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Volunteer",
  "registrationNumber": "231FA04534"
}

Response:
{
  "token": "jwt_token_here",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Volunteer",
    "registrationNumber": "231FA04534",
    "currentYear": 1
  }
}
```

### Get Profile
```
GET /api/auth/me
Authorization: Bearer jwt_token

Response includes:
{
  "user": {
    ...
    "registrationNumber": "231FA04534",
    "currentYear": 1,
    "academicYearStart": "2024-11-06T00:00:00.000Z"
  }
}
```

## Maintenance

### Manually Trigger Year Update
To manually update all academic years without waiting for cron:

```javascript
import { manualAcademicYearUpdate } from './utils/cronJobs.js'

const result = await manualAcademicYearUpdate()
console.log(result) // { success: true, updatedCount: 5 }
```

### View Cron Job Status
The cron job logs to console:
```
Academic year update cron job started (runs daily at midnight)
Running academic year update job...
Updated John Doe (231FA04534) to year 2
Academic year update completed. Updated 3 volunteers.
```

## Database Indexes

For performance, indexes are created on:
- `registrationNumber` (sparse index - only for volunteers)
- `email` (unique)
- `role`

## Frontend Integration

The signup form (`AuthSignup.jsx`) includes:
- Registration number input field (only for volunteers)
- Real-time format validation
- Error message display
- Format helper text
- Uppercase auto-conversion

## Future Enhancements

1. **Integration with University API:** Replace mock database with real university student information system
2. **Batch Import:** Admin interface to bulk import valid registration numbers
3. **Graduation Status:** Auto-archive accounts after 5 years
4. **Transfer Students:** Handle mid-year academic year changes
5. **Semester Tracking:** Track current semester in addition to year
