# 🎯 Testing the Registration Number System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Registration Numbers

Use any of these valid registration numbers to create a volunteer account:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Registration (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Sign Up" or "Get Started"
3. Fill in:
   - Name: `John Doe`
   - Email: `john@test.com`
   - Password: `password123`
   - Account Type: **Volunteer**
   - Registration Number: `231FA04534`
4. Click "Sign up"
5. **Expected:** Account created successfully, redirected to dashboard

### Test 2: Invalid Format - Too Short (Should FAIL ❌)
1. Try registration number: `231FA0453` (only 9 characters)
2. **Expected:** Error "Must be exactly 10 characters"

### Test 3: Invalid Format - Not Enough Letters (Should FAIL ❌)
1. Try registration number: `2314504534` (only 1 letter)
2. **Expected:** Error "Must contain at least 2 letters"

### Test 4: Invalid Format - Not Enough Numbers (Should FAIL ❌)
1. Try registration number: `ABCDEFGHIJ` (only 2 numbers)
2. **Expected:** Error "Must contain at least 3 numbers"

### Test 5: Invalid Format - Wrong Pattern (Should FAIL ❌)
1. Try registration number: `1234ABCDEF`
2. **Expected:** Error "Format should be like: 231FA04534"

### Test 6: Not in Database (Should FAIL ❌)
1. Try registration number: `999XX99999` (valid format but not in database)
2. **Expected:** Error "Registration number not found in university records"

### Test 7: Already Used (Should FAIL ❌)
1. Create account with `231FA04534`
2. Try to create another account with same `231FA04534`
3. **Expected:** Error "Registration number already registered"

### Test 8: Organizer/NGO Signup (No Registration Number) ✅
1. Select Account Type: **Organizer** or **NGO**
2. **Expected:** Registration number field should NOT appear
3. Can sign up without registration number

### Test 9: Check Academic Year
1. Create account with `231FA04534`
2. Login and go to profile
3. **Expected:** currentYear should be 1 (first year)

1. Create account with `221FA04001`
2. Login and go to profile
3. **Expected:** currentYear should be 2 (second year)

### Test 10: Year Auto-Update on Login
1. Create volunteer account
2. Manually change `academicYearStart` in database to 1 year ago
3. Logout and login again
4. **Expected:** currentYear should increment by 1

## 📊 What to Check

### In Frontend Signup Form:
- ✅ Registration number field appears only for Volunteers
- ✅ Input converts to uppercase automatically
- ✅ Real-time validation shows errors
- ✅ Format helper text displayed
- ✅ Red border on invalid input
- ✅ Cannot submit with invalid registration number

### In Backend Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673b8f3c...",
    "name": "John Doe",
    "email": "john@test.com",
    "role": "Volunteer",
    "registrationNumber": "231FA04534",
    "currentYear": 1,
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check user document
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 1,
  academicYearStart: ISODate("2024-11-06T..."),
  ...
}
```

## 🔧 Debugging

### If Registration Number Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding valid registration numbers..."
   Should see: "✅ Successfully added 23 registration numbers"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/auth/register
   Content-Type: application/json
   
   {
     "name": "Test User",
     "email": "test@test.com",
     "password": "password123",
     "role": "Volunteer",
     "registrationNumber": "231FA04534"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the register request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Registration number not found" | Use one of the valid test numbers listed above |
| "Already registered" | That registration number was used, try a different one |
| Field not showing | Make sure "Volunteer" role is selected |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Registration Numbers:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedRegistrations.js
const testRegistrationNumbers = [
  // Add your custom numbers here
  '231FA09999',
  '231CS88888',
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `users` collection
3. Manually add registration number to a user document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add valid registration numbers:
```javascript
POST /api/admin/registration-numbers
{
  "registrationNumbers": ["231FA09999", "231CS88888"]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Volunteer signup requires registration number
- [ ] Registration number format validated (10 chars, 3+ numbers, 2+ letters)
- [ ] Only valid registration numbers accepted
- [ ] Duplicate registration numbers rejected
- [ ] Academic year extracted correctly from registration number
- [ ] Organizer/NGO signup doesn't require registration number
- [ ] User profile shows registration number and current year
- [ ] Cron job running (check backend logs)
- [ ] Year updates on login for volunteers
- [ ] Error messages clear and helpful

## 🎓 Academic Year Testing

### Simulate Year Progression:

**Method 1: Manual Database Edit**
```javascript
// In MongoDB Compass or Shell
db.users.updateOne(
  { email: "john@test.com" },
  { 
    $set: { 
      academicYearStart: new Date("2023-01-01") 
    } 
  }
)
// Now login - year should auto-update to 2
```

**Method 2: Wait for Cron Job**
- Cron runs daily at midnight (00:00)
- Check backend logs next day for update confirmation

**Method 3: Trigger Manually** (Development Only)
```javascript
// In backend, create temp route:
app.get('/api/dev/update-years', async (req, res) => {
  const result = await manualAcademicYearUpdate()
  res.json(result)
})
// Visit: http://localhost:4000/api/dev/update-years
```

## 📚 Documentation

For complete system documentation, see:
- `REGISTRATION_SYSTEM.md` - Full technical documentation
- `backend/utils/registrationValidator.js` - Validation logic
- `backend/models/User.js` - User schema with volunteer fields
- `backend/controllers/authController.js` - Registration endpoint

## 🎉 Demo Scenario

**Complete Registration Flow:**

1. **As a Student:**
   - I am a student with registration number `231FA04534`
   - I go to the CVMP website
   - I click "Sign Up"
   - I select "Volunteer" as account type
   - I see a "Registration Number" field
   - I enter my registration number
   - System validates format in real-time
   - I fill other details and submit
   - Account created successfully!

2. **Behind the Scenes:**
   - Backend validates format (10 chars, 3 numbers, 2 letters)
   - Checks if `231FA04534` exists in valid numbers database
   - Verifies it's not already used
   - Extracts year: `23` → Year 1 (current first year)
   - Creates user with registration number and year
   - Sets `academicYearStart` to today

3. **One Year Later:**
   - Cron job runs at midnight
   - Checks all volunteers
   - Finds my account is 365+ days old
   - Updates my `currentYear` from 1 to 2
   - I'm now a second-year student!

---

**Happy Testing! 🚀**

If you encounter any issues, check:
1. Backend logs in terminal
2. Browser console for errors
3. Network tab for API responses
4. MongoDB for user documents

---

# Events System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Event Creation

Use any of these valid registration numbers to create an event:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Event Creation (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

### Test 2: Invalid Date Range (Should FAIL ❌)
1. Try:
   - Date Start: `2023-12-02`
   - Date End: `2023-12-01` (ends before it starts)
2. **Expected:** Error "End date must be after start date"

### Test 3: Missing Required Fields (Should FAIL ❌)
1. Leave out:
   - Title
   - Date Start
2. **Expected:** Error "Title is required", "Start date is required"

### Test 4: Invalid Date Format (Should FAIL ❌)
1. Try:
   - Date Start: `12/01/2023` (MM/DD/YYYY)
   - Date End: `02-12-2023` (DD-MM-YYYY)
2. **Expected:** Error "Invalid date format, use YYYY-MM-DD"

### Test 5: Past Date (Should FAIL ❌)
1. Try:
   - Date Start: `2020-01-01` (in the past)
   - Date End: `2020-01-02`
2. **Expected:** Error "Event date must be in the future"

### Test 6: Organizer Not Found (Should FAIL ❌)
1. Try to create an event with:
   - Organizer: `Jane Doe` (not in the database)
2. **Expected:** Error "Organizer not found"

### Test 7: Successful Event Creation with Valid Data (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Community Service Day`
   - Description: `A day of community service activities`
   - Date Start: `2024-01-15`
   - Date End: `2024-01-15`
   - Time: `9:00 AM`
   - Location: `Main Hall`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

## 📊 What to Check

### In Frontend Event Form:
- ✅ All required fields are present
- ✅ Dates are picked using a date picker
- ✅ Time is picked using a time picker
- ✅ Organizer is selected from a list
- ✅ Real-time validation shows errors
- ✅ Success message after event creation
- ✅ Event appears in the event list

### In Backend Response:
```json
{
  "event": {
    "id": "673b8f3c...",
    "title": "Volunteer Orientation",
    "description": "Introduction to volunteering",
    "dateStart": "2023-12-01T10:00:00Z",
    "dateEnd": "2023-12-02T10:00:00Z",
    "location": "Room 101",
    "organizer": {
      "id": "123abc...",
      "name": "John Doe",
      "organizationName": "CVMP"
    },
    "status": "active",
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check event document
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Event Creation Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/events
   Content-Type: application/json
   
   {
     "title": "Test Event",
     "description": "Testing event creation",
     "dateStart": "2023-12-01T10:00:00Z",
     "dateEnd": "2023-12-02T10:00:00Z",
     "location": "Room 101",
     "organizer": "John Doe"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the create event request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Organizer not found" | Ensure organizer exists in the database |
| "Invalid date format" | Use YYYY-MM-DD format for dates |
| "Event date must be in the future" | Choose a future date for the event |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Event creation form has all required fields
- [ ] Dates and times are validated correctly
- [ ] Organizer is selected from existing users
- [ ] Events are saved in the database with correct details
- [ ] Events appear in the frontend event list
- [ ] Error messages are clear and helpful

---

# Fetch Events System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Fetching Events

Use any of these valid registration numbers to fetch events:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Fetch Events (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Events" or "View Events"
3. **Expected:** List of events is visible
4. Check first event details:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`

### Test 2: No Events Found (Should PASS ✅)
1. Clear all events from the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** Message "No events found" is visible

### Test 3: Future Events Only (Should PASS ✅)
1. Ensure only future events are in the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** Only events with start date in the future are visible

### Test 4: Past Events Hidden (Should PASS ✅)
1. Ensure no past events are in the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** No past events are visible

## 📊 What to Check

### In Frontend Events Page:
- ✅ Events are listed with correct details
- ✅ No past events are shown
- ✅ Message "No events found" when applicable
- ✅ Events are sorted by date (earliest first)

### In Backend Response:
```json
{
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check events collection
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Fetching Events Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/events
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh events page
   - Click on the events request
   - Check Response tab for event data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No events found" | Add events to the database for testing |
| Events not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Events are fetched and displayed correctly
- [ ] No past events are shown
- [ ] "No events found" message appears when applicable
- [ ] Events are sorted by date (earliest first)

---

# Upcoming Events Widget

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Upcoming Events Widget

Use any of these valid registration numbers to test the widget:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Upcoming Events Fetch (Should PASS ✅)
1. Go to http://localhost:5173
2. Add Upcoming Events widget to dashboard
3. **Expected:** Widget shows upcoming events
4. Check first event details:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`

### Test 2: No Upcoming Events (Should PASS ✅)
1. Clear all upcoming events from the database
2. Go to http://localhost:5173
3. Add Upcoming Events widget to dashboard
4. **Expected:** Widget shows "No upcoming events" message

### Test 3: Past Events Hidden (Should PASS ✅)
1. Ensure no past events are in the database
2. Go to http://localhost:5173
3. Add Upcoming Events widget to dashboard
4. **Expected:** No past events are visible in the widget

## 📊 What to Check

### In Frontend Upcoming Events Widget:
- ✅ Upcoming events are listed with correct details
- ✅ No past events are shown
- ✅ Message "No upcoming events" when applicable
- ✅ Events are sorted by date (earliest first)

### In Backend Response:
```json
{
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check events collection
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Upcoming Events Widget Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/events/upcoming
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh dashboard with widget
   - Click on the upcoming events request
   - Check Response tab for event data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No upcoming events" | Add events with future dates to the database |
| Events not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Upcoming events are fetched and displayed correctly
- [ ] No past events are shown
- [ ] "No upcoming events" message appears when applicable
- [ ] Events are sorted by date (earliest first)

---

# Admin Panel

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Access Admin Panel
- Go to http://localhost:5173/admin
- Login with admin credentials:
  - Email: `admin@test.com`
  - Password: `admin123`

### 3. Test Admin Functions

#### User Management:
- View all users
- Search by name, email, or registration number
- Filter by role (Volunteer, Organizer, NGO)
- Edit user details (name, email, role, registration number)
- Delete a user (soft delete, mark as inactive)

#### Event Management:
- View all events
- Search by title, date, or organizer
- Filter by status (active, inactive)
- Edit event details (title, description, date, location, organizer)
- Delete an event (soft delete, mark as inactive)

## 🧪 Test Cases

### Test 1: Valid Admin Login (Should PASS ✅)
1. Go to http://localhost:5173/admin
2. Enter:
   - Email: `admin@test.com`
   - Password: `admin123`
3. Click "Login"
4. **Expected:** Logged in as admin, redirected to admin dashboard

### Test 2: Invalid Password (Should FAIL ❌)
1. Go to http://localhost:5173/admin
2. Enter:
   - Email: `admin@test.com`
   - Password: `wrongpassword`
3. Click "Login"
4. **Expected:** Error "Invalid email or password"

### Test 3: Access Denied - Non-Admin (Should FAIL ❌)
1. Login as a regular user (not admin)
2. Try to access http://localhost:5173/admin
3. **Expected:** Redirected to homepage, error message "Access denied"

### Test 4: View All Users (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. **Expected:** List of all users is visible

### Test 5: Search and Filter Users (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Search for user by name/email
4. Filter users by role
5. **Expected:** Correct users are displayed based on search/filter

### Test 6: Edit User Details (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Edit a user's details (e.g., change role to Organizer)
4. **Expected:** User details updated successfully

### Test 7: Delete User (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Delete a user
4. **Expected:** User marked as inactive, not shown in active users list

### Test 8: View All Events (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. **Expected:** List of all events is visible

### Test 9: Search and Filter Events (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Search for event by title/date
4. Filter events by status
5. **Expected:** Correct events are displayed based on search/filter

### Test 10: Edit Event Details (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Edit an event's details (e.g., change date or location)
4. **Expected:** Event details updated successfully

### Test 11: Delete Event (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Delete an event
4. **Expected:** Event marked as inactive, not shown in active events list

## 📊 What to Check

### In Frontend Admin Panel:
- ✅ Admin login works with valid credentials
- ✅ Invalid login shows error message
- ✅ Admin dashboard shows user and event statistics
- ✅ User management functions (view, search, filter, edit, delete) work correctly
- ✅ Event management functions (view, search, filter, edit, delete) work correctly

### In Backend Response:
```json
{
  "users": [
    {
      "id": "673b8f3c...",
      "name": "John Doe",
      "email": "john@test.com",
      "role": "Volunteer",
      "registrationNumber": "231FA04534",
      "currentYear": 1,
      ...
    }
  ],
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check users and events collections
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 1,
  academicYearStart: ISODate("2024-11-06T..."),
  ...
}

{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Admin Panel Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "Admin login attempt"
   Should see: "User management data fetched"
   Should see: "Event management data fetched"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/auth/admin-login
   Content-Type: application/json
   
   {
     "email": "admin@test.com",
     "password": "admin123"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Attempt admin login
   - Click on the login request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Invalid email or password" | Check admin credentials in database |
| "Access denied" | Ensure user is an admin in the database |
| Data not showing | Check if data exists in users/events collections |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Admin User:
- Ensure admin user exists in the database:
```javascript
// In MongoDB Compass or Shell
db.users.insertOne({
  name: "Admin",
  email: "admin@test.com",
  password: "hashed_admin_password",
  role: "admin",
  registrationNumber: "admin001",
  currentYear: 1,
  academicYearStart: new Date(),
})
```

### Add More Users/Events:

**Option 1: Edit Seed Files**
```javascript
// backend/seed/seedUsers.js
const initialUsers = [
  {
    name: "Admin",
    email: "admin@test.com",
    password: "hashed_admin_password",
    role: "admin",
    registrationNumber: "admin001",
    currentYear: 1,
    academicYearStart: new Date(),
  },
  // Add more users here
]

// backend/seed/seedEvents.js
const initialEvents = [
  {
    title: "Admin Meeting",
    description: "Monthly admin meeting",
    dateStart: new Date("2024-01-10T10:00:00Z"),
    dateEnd: new Date("2024-01-10T12:00:00Z"),
    location: "Admin Office",
    organizer: "Admin",
    status: "active"
  },
  // Add more events here
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `users` or `events` collection
3. Manually add a new user or event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add users/events:
```javascript
POST /api/admin/users
{
  "users": [
    {
      "name": "New User",
      "email": "newuser@test.com",
      "password": "hashed_password",
      "role": "Volunteer",
      "registrationNumber": "231FA04536"
    }
  ]
}

POST /api/admin/events
{
  "events": [
    {
      "title": "New Event",
      "description": "Description of new event",
      "dateStart": "2024-02-01T10:00:00Z",
      "dateEnd": "2024-02-01T12:00:00Z",
      "location": "New Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Admin login works with valid credentials
- [ ] Invalid login shows error message
- [ ] Admin dashboard shows user and event statistics
- [ ] User management functions (view, search, filter, edit, delete) work correctly
- [ ] Event management functions (view, search, filter, edit, delete) work correctly

---

# Notifications System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Notifications

Use any of these valid registration numbers to test notifications:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Notifications Fetch (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Notifications" or "View Notifications"
3. **Expected:** List of notifications is visible
4. Check first notification details:
   - Type: `Registration`
   - Message: `You have successfully registered`
   - Date: `2023-11-06`
   - Status: `Unread`

### Test 2: No Notifications Found (Should PASS ✅)
1. Clear all notifications from the database
2. Go to http://localhost:5173
3. Click "Notifications" or "View Notifications"
4. **Expected:** Message "No notifications found" is visible

### Test 3: Read/Unread Status (Should PASS ✅)
1. Ensure some notifications are unread
2. Go to http://localhost:5173
3. Click "Notifications" or "View Notifications"
4. **Expected:** Unread notifications are marked as such

## 📊 What to Check

### In Frontend Notifications Page:
- ✅ Notifications are listed with correct details
- ✅ No notifications message when applicable
- ✅ Unread notifications are marked
- ✅ Notifications are sorted by date (newest first)

### In Backend Response:
```json
{
  "notifications": [
    {
      "id": "673b8f3c...",
      "type": "Registration",
      "message": "You have successfully registered",
      "date": "2023-11-06T10:00:00Z",
      "status": "unread",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check notifications collection
{
  type: "Registration",
  message: "You have successfully registered",
  date: ISODate("2023-11-06T10:00:00Z"),
  status: "unread",
  ...
}
```

## 🔧 Debugging

### If Notifications Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial notifications..."
   Should see: "✅ Successfully added 10 notifications"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/notifications
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh notifications page
   - Click on the notifications request
   - Check Response tab for notification data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No notifications found" | Add notifications to the database for testing |
| Notifications not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Notifications:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedNotifications.js
const initialNotifications = [
  {
    type: "Registration",
    message: "You have successfully registered",
    date: new Date(),
    status: "unread"
  },
  // Add more notifications here
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `notifications` collection
3. Manually add a new notification document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add notifications:
```javascript
POST /api/admin/notifications
{
  "notifications": [
    {
      "type": "Registration",
      "message": "You have successfully registered",
      "date": "2023-11-06T10:00:00Z",
      "status": "unread"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Notifications are fetched and displayed correctly
- [ ] No notifications message appears when applicable
- [ ] Unread notifications are marked
- [ ] Notifications are sorted by date (newest first)

---

# Cron Job

## Quick Start Guide

### 1. Backend Server Running ✅
- **Backend:** http://localhost:4000

### 2. Test Cron Job

Use any of these valid registration numbers to test the cron job:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Cron Job Execution (Should PASS ✅)
1. Ensure cron job is set to run every day at midnight
2. Wait for the cron job to execute
3. **Expected:** User academic years are updated correctly

### Test 2: Manual Trigger (Should PASS ✅)
1. Go to backend code
2. Temporarily expose manual trigger endpoint
3. Trigger cron job manually
4. **Expected:** User academic years are updated immediately

## 📊 What to Check

### In Backend Logs:
- ✅ Check for cron job execution logs
- ✅ Check for user updates logs

### In MongoDB Database:
```javascript
// Check users collection
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 2, // Should be incremented
  academicYearStart: ISODate("2023-11-06T..."),
  ...
}
```

## 🔧 Debugging

### If Cron Job Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "Cron job started"
   Should see: "Updating academic years for volunteers"
   Should see: "User John Doe academic year updated to 2"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/dev/update-years
   ```

3. **Check MongoDB:**
   - Verify user documents are updated with correct `currentYear`

### Common Issues:

| Issue | Solution |
|-------|----------|
| Cron job not running | Check if cron is enabled and running in the server |
| User year not updating | Check cron job logic and database update queries |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Simulate Year Progression:

**Method 1: Manual Database Edit**
```javascript
// In MongoDB Compass or Shell
db.users.updateMany(
  {},
  { 
    $inc: { currentYear: 1 } 
  }
)
// All users' currentYear should increment by 1
```

**Method 2: Wait for Cron Job**
- Cron runs daily at midnight (00:00)
- Check backend logs next day for update confirmation

**Method 3: Trigger Manually** (Development Only)
```javascript
// In backend, create temp route:
app.get('/api/dev/update-years', async (req, res) => {
  const result = await manualAcademicYearUpdate()
  res.json(result)
})
// Visit: http://localhost:4000/api/dev/update-years
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Cron job runs daily and updates user academic years
- [ ] Manual trigger works as expected
- [ ] Backend logs show cron job execution and user updates

---

# System Documentation

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. View Documentation
- Go to http://localhost:5173/docs
- Browse through the documentation sections:
  - Overview
  - Registration System
  - Events System
  - Admin Panel
  - API Endpoints
  - Database Schema
  - Cron Job

## 📚 Documentation Structure

### Overview
- System architecture
- Technologies used
- Setup instructions

### Registration System
- Registration number format
- Validation rules
- Success and error messages
- Database schema for users
- API endpoints for registration

### Events System
- Event creation and management
- Event data model
- API endpoints for events

### Admin Panel
- Admin functionalities
- User and event management
- Access control

### API Endpoints
- List of all API endpoints
- Request and response examples
- Error codes and messages

### Database Schema
- MongoDB collections and documents
- Field types and validation

### Cron Job
- Cron job purpose and functionality
- Manual trigger instructions
- Logs and monitoring

## 🔧 Debugging

### If Documentation Not Working:

1. **Check Frontend Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

2. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh documentation page
   - Check for any failed requests

3. **Check Backend Logs:**
   - Ensure backend is running and accessible
   - Check for any error messages in the terminal

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Page not found" | Check if the documentation server is running |
| "Failed to load resource" | Check network connection and server status |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## ✅ Success Checklist

After implementing, verify:
- [ ] Documentation is accessible and displays correctly
- [ ] All links and references are working
- [ ] Code examples are correct and functional
- [ ] Error messages and troubleshooting tips are helpful

---

# Testing Checklist

## Registration System
- [ ] Test valid and invalid registration numbers
- [ ] Test registration form fields and validations
- [ ] Test backend registration API
- [ ] Test MongoDB user document creation
- [ ] Test frontend and backend integration

## Events System
- [ ] Test event creation form and validations
- [ ] Test backend event API
- [ ] Test MongoDB event document creation
- [ ] Test frontend and backend integration

## Admin Panel
- [ ] Test admin login and access control
- [ ] Test user and event management functions
- [ ] Test backend admin APIs
- [ ] Test MongoDB user and event document updates
- [ ] Test frontend and backend integration

## Notifications System
- [ ] Test notifications fetching and display
- [ ] Test backend notifications API
- [ ] Test MongoDB notifications document creation
- [ ] Test frontend and backend integration

## Cron Job
- [ ] Test cron job execution and user updates
- [ ] Test manual trigger of cron job
- [ ] Test backend cron job logs
- [ ] Test MongoDB user document updates
- [ ] Test frontend and backend integration

## Documentation
- [ ] Test accessibility and correctness of documentation
- [ ] Test all links and references
- [ ] Test code examples and troubleshooting tips

---

# Troubleshooting

## Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| "Registration number not found" | Use one of the valid test numbers listed above |
| "Already registered" | That registration number was used, try a different one |
| Field not showing | Make sure "Volunteer" role is selected |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |
| "Invalid email or password" | Check admin credentials in database |
| "Access denied" | Ensure user is an admin in the database |
| Data not showing | Check if data exists in users/events collections |
| Cron job not running | Check if cron is enabled and running in the server |
| User year not updating | Check cron job logic and database update queries |
| "Page not found" | Check if the documentation server is running |
| "Failed to load resource" | Check network connection and server status |

## When to Seek Help
- If you encounter an issue that you cannot resolve using the troubleshooting tips
- If you believe there is a bug in the system
- If you have suggestions for improvements or new features

## How to Seek Help
- Contact the development team via email or messaging platform
- Provide a detailed description of the issue or suggestion
- Include steps to reproduce the issue, if applicable
- Be responsive to follow-up questions and requests for more information

---

# Feedback and Improvements

## We Value Your Feedback!
- Please let us know about your experience testing the system
- Report any issues, bugs, or suggestions for improvement
- Your feedback will help us enhance the system and provide a better user experience

## How to Provide Feedback
- Contact the development team via email or messaging platform
- Provide a detailed description of your feedback
- Include screenshots or screen recordings, if applicable
- Be specific about the steps to reproduce any issues

## What Happens to Your Feedback
- We will review and prioritize your feedback
- We will communicate any necessary follow-up actions or questions
- We will keep you updated on the status of your feedback and any resulting improvements

---

# Thank You for Your Participation!

## We Appreciate Your Help in Testing the System
- Your testing and feedback are invaluable to us
- Together, we can ensure the system is robust, user-friendly, and meets the needs of all users

## Next Steps
- Continue testing the system using the provided test cases and scenarios
- Report any issues, bugs, or suggestions for improvement
- Stay engaged and provide feedback throughout the testing process

## Stay Informed
- Keep an eye out for updates and announcements from the development team
- Join the project meetings or discussions, if applicable
- Review the documentation and release notes for new features and changes

---

# 🎯 Testing the Registration Number System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Registration Numbers

Use any of these valid registration numbers to create a volunteer account:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Registration (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Sign Up" or "Get Started"
3. Fill in:
   - Name: `John Doe`
   - Email: `john@test.com`
   - Password: `password123`
   - Account Type: **Volunteer**
   - Registration Number: `231FA04534`
4. Click "Sign up"
5. **Expected:** Account created successfully, redirected to dashboard

### Test 2: Invalid Format - Too Short (Should FAIL ❌)
1. Try registration number: `231FA0453` (only 9 characters)
2. **Expected:** Error "Must be exactly 10 characters"

### Test 3: Invalid Format - Not Enough Letters (Should FAIL ❌)
1. Try registration number: `2314504534` (only 1 letter)
2. **Expected:** Error "Must contain at least 2 letters"

### Test 4: Invalid Format - Not Enough Numbers (Should FAIL ❌)
1. Try registration number: `ABCDEFGHIJ` (only 2 numbers)
2. **Expected:** Error "Must contain at least 3 numbers"

### Test 5: Invalid Format - Wrong Pattern (Should FAIL ❌)
1. Try registration number: `1234ABCDEF`
2. **Expected:** Error "Format should be like: 231FA04534"

### Test 6: Not in Database (Should FAIL ❌)
1. Try registration number: `999XX99999` (valid format but not in database)
2. **Expected:** Error "Registration number not found in university records"

### Test 7: Already Used (Should FAIL ❌)
1. Create account with `231FA04534`
2. Try to create another account with same `231FA04534`
3. **Expected:** Error "Registration number already registered"

### Test 8: Organizer/NGO Signup (No Registration Number) ✅
1. Select Account Type: **Organizer** or **NGO**
2. **Expected:** Registration number field should NOT appear
3. Can sign up without registration number

### Test 9: Check Academic Year
1. Create account with `231FA04534`
2. Login and go to profile
3. **Expected:** currentYear should be 1 (first year)

1. Create account with `221FA04001`
2. Login and go to profile
3. **Expected:** currentYear should be 2 (second year)

### Test 10: Year Auto-Update on Login
1. Create volunteer account
2. Manually change `academicYearStart` in database to 1 year ago
3. Logout and login again
4. **Expected:** currentYear should increment by 1

## 📊 What to Check

### In Frontend Signup Form:
- ✅ Registration number field appears only for Volunteers
- ✅ Input converts to uppercase automatically
- ✅ Real-time validation shows errors
- ✅ Format helper text displayed
- ✅ Red border on invalid input
- ✅ Cannot submit with invalid registration number

### In Backend Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673b8f3c...",
    "name": "John Doe",
    "email": "john@test.com",
    "role": "Volunteer",
    "registrationNumber": "231FA04534",
    "currentYear": 1,
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check user document
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 1,
  academicYearStart: ISODate("2024-11-06T..."),
  ...
}
```

## 🔧 Debugging

### If Registration Number Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding valid registration numbers..."
   Should see: "✅ Successfully added 23 registration numbers"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/auth/register
   Content-Type: application/json
   
   {
     "name": "Test User",
     "email": "test@test.com",
     "password": "password123",
     "role": "Volunteer",
     "registrationNumber": "231FA04534"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the register request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Registration number not found" | Use one of the valid test numbers listed above |
| "Already registered" | That registration number was used, try a different one |
| Field not showing | Make sure "Volunteer" role is selected |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Registration Numbers:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedRegistrations.js
const testRegistrationNumbers = [
  // Add your custom numbers here
  '231FA09999',
  '231CS88888',
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `users` collection
3. Manually add registration number to a user document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add valid registration numbers:
```javascript
POST /api/admin/registration-numbers
{
  "registrationNumbers": ["231FA09999", "231CS88888"]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Volunteer signup requires registration number
- [ ] Registration number format validated (10 chars, 3+ numbers, 2+ letters)
- [ ] Only valid registration numbers accepted
- [ ] Duplicate registration numbers rejected
- [ ] Academic year extracted correctly from registration number
- [ ] Organizer/NGO signup doesn't require registration number
- [ ] User profile shows registration number and current year
- [ ] Cron job running (check backend logs)
- [ ] Year updates on login for volunteers
- [ ] Error messages clear and helpful

## 🎓 Academic Year Testing

### Simulate Year Progression:

**Method 1: Manual Database Edit**
```javascript
// In MongoDB Compass or Shell
db.users.updateOne(
  { email: "john@test.com" },
  { 
    $set: { 
      academicYearStart: new Date("2023-01-01") 
    } 
  }
)
// Now login - year should auto-update to 2
```

**Method 2: Wait for Cron Job**
- Cron runs daily at midnight (00:00)
- Check backend logs next day for update confirmation

**Method 3: Trigger Manually** (Development Only)
```javascript
// In backend, create temp route:
app.get('/api/dev/update-years', async (req, res) => {
  const result = await manualAcademicYearUpdate()
  res.json(result)
})
// Visit: http://localhost:4000/api/dev/update-years
```

## 📚 Documentation

For complete system documentation, see:
- `REGISTRATION_SYSTEM.md` - Full technical documentation
- `backend/utils/registrationValidator.js` - Validation logic
- `backend/models/User.js` - User schema with volunteer fields
- `backend/controllers/authController.js` - Registration endpoint

## 🎉 Demo Scenario

**Complete Registration Flow:**

1. **As a Student:**
   - I am a student with registration number `231FA04534`
   - I go to the CVMP website
   - I click "Sign Up"
   - I select "Volunteer" as account type
   - I see a "Registration Number" field
   - I enter my registration number
   - System validates format in real-time
   - I fill other details and submit
   - Account created successfully!

2. **Behind the Scenes:**
   - Backend validates format (10 chars, 3 numbers, 2 letters)
   - Checks if `231FA04534` exists in valid numbers database
   - Verifies it's not already used
   - Extracts year: `23` → Year 1 (current first year)
   - Creates user with registration number and year
   - Sets `academicYearStart` to today

3. **One Year Later:**
   - Cron job runs at midnight
   - Checks all volunteers
   - Finds my account is 365+ days old
   - Updates my `currentYear` from 1 to 2
   - I'm now a second-year student!

---

**Happy Testing! 🚀**

If you encounter any issues, check:
1. Backend logs in terminal
2. Browser console for errors
3. Network tab for API responses
4. MongoDB for user documents

---

# Events System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Event Creation

Use any of these valid registration numbers to create an event:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Event Creation (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

### Test 2: Invalid Date Range (Should FAIL ❌)
1. Try:
   - Date Start: `2023-12-02`
   - Date End: `2023-12-01` (ends before it starts)
2. **Expected:** Error "End date must be after start date"

### Test 3: Missing Required Fields (Should FAIL ❌)
1. Leave out:
   - Title
   - Date Start
2. **Expected:** Error "Title is required", "Start date is required"

### Test 4: Invalid Date Format (Should FAIL ❌)
1. Try:
   - Date Start: `12/01/2023` (MM/DD/YYYY)
   - Date End: `02-12-2023` (DD-MM-YYYY)
2. **Expected:** Error "Invalid date format, use YYYY-MM-DD"

### Test 5: Past Date (Should FAIL ❌)
1. Try:
   - Date Start: `2020-01-01` (in the past)
   - Date End: `2020-01-02`
2. **Expected:** Error "Event date must be in the future"

### Test 6: Organizer Not Found (Should FAIL ❌)
1. Try to create an event with:
   - Organizer: `Jane Doe` (not in the database)
2. **Expected:** Error "Organizer not found"

### Test 7: Successful Event Creation with Valid Data (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Community Service Day`
   - Description: `A day of community service activities`
   - Date Start: `2024-01-15`
   - Date End: `2024-01-15`
   - Time: `9:00 AM`
   - Location: `Main Hall`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

## 📊 What to Check

### In Frontend Event Form:
- ✅ All required fields are present
- ✅ Dates are picked using a date picker
- ✅ Time is picked using a time picker
- ✅ Organizer is selected from a list
- ✅ Real-time validation shows errors
- ✅ Success message after event creation
- ✅ Event appears in the event list

### In Backend Response:
```json
{
  "event": {
    "id": "673b8f3c...",
    "title": "Volunteer Orientation",
    "description": "Introduction to volunteering",
    "dateStart": "2023-12-01T10:00:00Z",
    "dateEnd": "2023-12-02T10:00:00Z",
    "location": "Room 101",
    "organizer": {
      "id": "123abc...",
      "name": "John Doe",
      "organizationName": "CVMP"
    },
    "status": "active",
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check event document
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Event Creation Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/events
   Content-Type: application/json
   
   {
     "title": "Test Event",
     "description": "Testing event creation",
     "dateStart": "2023-12-01T10:00:00Z",
     "dateEnd": "2023-12-02T10:00:00Z",
     "location": "Room 101",
     "organizer": "John Doe"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the create event request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Organizer not found" | Ensure organizer exists in the database |
| "Invalid date format" | Use YYYY-MM-DD format for dates |
| "Event date must be in the future" | Choose a future date for the event |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Event creation form has all required fields
- [ ] Dates and times are validated correctly
- [ ] Organizer is selected from existing users
- [ ] Events are saved in the database with correct details
- [ ] Events appear in the frontend event list
- [ ] Error messages are clear and helpful

---

# Fetch Events System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Fetching Events

Use any of these valid registration numbers to fetch events:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Fetch Events (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Events" or "View Events"
3. **Expected:** List of events is visible
4. Check first event details:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`

### Test 2: No Events Found (Should PASS ✅)
1. Clear all events from the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** Message "No events found" is visible

### Test 3: Future Events Only (Should PASS ✅)
1. Ensure only future events are in the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** Only events with start date in the future are visible

### Test 4: Past Events Hidden (Should PASS ✅)
1. Ensure no past events are in the database
2. Go to http://localhost:5173
3. Click "Events" or "View Events"
4. **Expected:** No past events are visible

## 📊 What to Check

### In Frontend Events Page:
- ✅ Events are listed with correct details
- ✅ No past events are shown
- ✅ Message "No events found" when applicable
- ✅ Events are sorted by date (earliest first)

### In Backend Response:
```json
{
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check events collection
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Fetching Events Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/events
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh events page
   - Click on the events request
   - Check Response tab for event data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No events found" | Add events to the database for testing |
| Events not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Events are fetched and displayed correctly
- [ ] No past events are shown
- [ ] "No events found" message appears when applicable
- [ ] Events are sorted by date (earliest first)

---

# Upcoming Events Widget

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Upcoming Events Widget

Use any of these valid registration numbers to test the widget:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Upcoming Events Fetch (Should PASS ✅)
1. Go to http://localhost:5173
2. Add Upcoming Events widget to dashboard
3. **Expected:** Widget shows upcoming events
4. Check first event details:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`

### Test 2: No Upcoming Events (Should PASS ✅)
1. Clear all upcoming events from the database
2. Go to http://localhost:5173
3. Add Upcoming Events widget to dashboard
4. **Expected:** Widget shows "No upcoming events" message

### Test 3: Past Events Hidden (Should PASS ✅)
1. Ensure no past events are in the database
2. Go to http://localhost:5173
3. Add Upcoming Events widget to dashboard
4. **Expected:** No past events are visible in the widget

## 📊 What to Check

### In Frontend Upcoming Events Widget:
- ✅ Upcoming events are listed with correct details
- ✅ No past events are shown
- ✅ Message "No upcoming events" when applicable
- ✅ Events are sorted by date (earliest first)

### In Backend Response:
```json
{
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check events collection
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Upcoming Events Widget Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/events/upcoming
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh dashboard with widget
   - Click on the upcoming events request
   - Check Response tab for event data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No upcoming events" | Add events with future dates to the database |
| Events not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Events:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedEvents.js
const initialEvents = [
  // Add your custom events here
  {
    title: "Test Event",
    description: "This is a test event",
    dateStart: new Date("2024-01-01T10:00:00Z"),
    dateEnd: new Date("2024-01-01T12:00:00Z"),
    location: "Test Location",
    organizer: "John Doe",
    status: "active"
  },
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `events` collection
3. Manually add a new event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add events:
```javascript
POST /api/admin/events
{
  "events": [
    {
      "title": "Test Event",
      "description": "This is a test event",
      "dateStart": "2024-01-01T10:00:00Z",
      "dateEnd": "2024-01-01T12:00:00Z",
      "location": "Test Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Upcoming events are fetched and displayed correctly
- [ ] No past events are shown
- [ ] "No upcoming events" message appears when applicable
- [ ] Events are sorted by date (earliest first)

---

# Admin Panel

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Access Admin Panel
- Go to http://localhost:5173/admin
- Login with admin credentials:
  - Email: `admin@test.com`
  - Password: `admin123`

### 3. Test Admin Functions

#### User Management:
- View all users
- Search by name, email, or registration number
- Filter by role (Volunteer, Organizer, NGO)
- Edit user details (name, email, role, registration number)
- Delete a user (soft delete, mark as inactive)

#### Event Management:
- View all events
- Search by title, date, or organizer
- Filter by status (active, inactive)
- Edit event details (title, description, date, location, organizer)
- Delete an event (soft delete, mark as inactive)

## 🧪 Test Cases

### Test 1: Valid Admin Login (Should PASS ✅)
1. Go to http://localhost:5173/admin
2. Enter:
   - Email: `admin@test.com`
   - Password: `admin123`
3. Click "Login"
4. **Expected:** Logged in as admin, redirected to admin dashboard

### Test 2: Invalid Password (Should FAIL ❌)
1. Go to http://localhost:5173/admin
2. Enter:
   - Email: `admin@test.com`
   - Password: `wrongpassword`
3. Click "Login"
4. **Expected:** Error "Invalid email or password"

### Test 3: Access Denied - Non-Admin (Should FAIL ❌)
1. Login as a regular user (not admin)
2. Try to access http://localhost:5173/admin
3. **Expected:** Redirected to homepage, error message "Access denied"

### Test 4: View All Users (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. **Expected:** List of all users is visible

### Test 5: Search and Filter Users (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Search for user by name/email
4. Filter users by role
5. **Expected:** Correct users are displayed based on search/filter

### Test 6: Edit User Details (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Edit a user's details (e.g., change role to Organizer)
4. **Expected:** User details updated successfully

### Test 7: Delete User (Should PASS ✅)
1. Login as admin
2. Go to "User Management" section
3. Delete a user
4. **Expected:** User marked as inactive, not shown in active users list

### Test 8: View All Events (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. **Expected:** List of all events is visible

### Test 9: Search and Filter Events (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Search for event by title/date
4. Filter events by status
5. **Expected:** Correct events are displayed based on search/filter

### Test 10: Edit Event Details (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Edit an event's details (e.g., change date or location)
4. **Expected:** Event details updated successfully

### Test 11: Delete Event (Should PASS ✅)
1. Login as admin
2. Go to "Event Management" section
3. Delete an event
4. **Expected:** Event marked as inactive, not shown in active events list

## 📊 What to Check

### In Frontend Admin Panel:
- ✅ Admin login works with valid credentials
- ✅ Invalid login shows error message
- ✅ Admin dashboard shows user and event statistics
- ✅ User management functions (view, search, filter, edit, delete) work correctly
- ✅ Event management functions (view, search, filter, edit, delete) work correctly

### In Backend Response:
```json
{
  "users": [
    {
      "id": "673b8f3c...",
      "name": "John Doe",
      "email": "john@test.com",
      "role": "Volunteer",
      "registrationNumber": "231FA04534",
      "currentYear": 1,
      ...
    }
  ],
  "events": [
    {
      "id": "673b8f3c...",
      "title": "Volunteer Orientation",
      "description": "Introduction to volunteering",
      "dateStart": "2023-12-01T10:00:00Z",
      "dateEnd": "2023-12-02T10:00:00Z",
      "location": "Room 101",
      "organizer": {
        "id": "123abc...",
        "name": "John Doe",
        "organizationName": "CVMP"
      },
      "status": "active",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check users and events collections
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 1,
  academicYearStart: ISODate("2024-11-06T..."),
  ...
}

{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Admin Panel Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "Admin login attempt"
   Should see: "User management data fetched"
   Should see: "Event management data fetched"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/auth/admin-login
   Content-Type: application/json
   
   {
     "email": "admin@test.com",
     "password": "admin123"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Attempt admin login
   - Click on the login request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Invalid email or password" | Check admin credentials in database |
| "Access denied" | Ensure user is an admin in the database |
| Data not showing | Check if data exists in users/events collections |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Admin User:
- Ensure admin user exists in the database:
```javascript
// In MongoDB Compass or Shell
db.users.insertOne({
  name: "Admin",
  email: "admin@test.com",
  password: "hashed_admin_password",
  role: "admin",
  registrationNumber: "admin001",
  currentYear: 1,
  academicYearStart: new Date(),
})
```

### Add More Users/Events:

**Option 1: Edit Seed Files**
```javascript
// backend/seed/seedUsers.js
const initialUsers = [
  {
    name: "Admin",
    email: "admin@test.com",
    password: "hashed_admin_password",
    role: "admin",
    registrationNumber: "admin001",
    currentYear: 1,
    academicYearStart: new Date(),
  },
  // Add more users here
]

// backend/seed/seedEvents.js
const initialEvents = [
  {
    title: "Admin Meeting",
    description: "Monthly admin meeting",
    dateStart: new Date("2024-01-10T10:00:00Z"),
    dateEnd: new Date("2024-01-10T12:00:00Z"),
    location: "Admin Office",
    organizer: "Admin",
    status: "active"
  },
  // Add more events here
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `users` or `events` collection
3. Manually add a new user or event document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add users/events:
```javascript
POST /api/admin/users
{
  "users": [
    {
      "name": "New User",
      "email": "newuser@test.com",
      "password": "hashed_password",
      "role": "Volunteer",
      "registrationNumber": "231FA04536"
    }
  ]
}

POST /api/admin/events
{
  "events": [
    {
      "title": "New Event",
      "description": "Description of new event",
      "dateStart": "2024-02-01T10:00:00Z",
      "dateEnd": "2024-02-01T12:00:00Z",
      "location": "New Location",
      "organizer": "John Doe"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Admin login works with valid credentials
- [ ] Invalid login shows error message
- [ ] Admin dashboard shows user and event statistics
- [ ] User management functions (view, search, filter, edit, delete) work correctly
- [ ] Event management functions (view, search, filter, edit, delete) work correctly

---

# Notifications System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Notifications

Use any of these valid registration numbers to test notifications:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Notifications Fetch (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Notifications" or "View Notifications"
3. **Expected:** List of notifications is visible
4. Check first notification details:
   - Type: `Registration`
   - Message: `You have successfully registered`
   - Date: `2023-11-06`
   - Status: `Unread`

### Test 2: No Notifications Found (Should PASS ✅)
1. Clear all notifications from the database
2. Go to http://localhost:5173
3. Click "Notifications" or "View Notifications"
4. **Expected:** Message "No notifications found" is visible

### Test 3: Read/Unread Status (Should PASS ✅)
1. Ensure some notifications are unread
2. Go to http://localhost:5173
3. Click "Notifications" or "View Notifications"
4. **Expected:** Unread notifications are marked as such

## 📊 What to Check

### In Frontend Notifications Page:
- ✅ Notifications are listed with correct details
- ✅ No notifications message when applicable
- ✅ Unread notifications are marked
- ✅ Notifications are sorted by date (newest first)

### In Backend Response:
```json
{
  "notifications": [
    {
      "id": "673b8f3c...",
      "type": "Registration",
      "message": "You have successfully registered",
      "date": "2023-11-06T10:00:00Z",
      "status": "unread",
      ...
    }
  ]
}
```

### In MongoDB Database:
```javascript
// Check notifications collection
{
  type: "Registration",
  message: "You have successfully registered",
  date: ISODate("2023-11-06T10:00:00Z"),
  status: "unread",
  ...
}
```

## 🔧 Debugging

### If Notifications Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial notifications..."
   Should see: "✅ Successfully added 10 notifications"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/notifications
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh notifications page
   - Click on the notifications request
   - Check Response tab for notification data

### Common Issues:

| Issue | Solution |
|-------|----------|
| "No notifications found" | Add notifications to the database for testing |
| Notifications not updating | Check if frontend is correctly fetching from backend |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Notifications:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedNotifications.js
const initialNotifications = [
  {
    type: "Registration",
    message: "You have successfully registered",
    date: new Date(),
    status: "unread"
  },
  // Add more notifications here
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `notifications` collection
3. Manually add a new notification document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add notifications:
```javascript
POST /api/admin/notifications
{
  "notifications": [
    {
      "type": "Registration",
      "message": "You have successfully registered",
      "date": "2023-11-06T10:00:00Z",
      "status": "unread"
    }
  ]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Notifications are fetched and displayed correctly
- [ ] No notifications message appears when applicable
- [ ] Unread notifications are marked
- [ ] Notifications are sorted by date (newest first)

---

# Cron Job

## Quick Start Guide

### 1. Backend Server Running ✅
- **Backend:** http://localhost:4000

### 2. Test Cron Job

Use any of these valid registration numbers to test the cron job:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Cron Job Execution (Should PASS ✅)
1. Ensure cron job is set to run every day at midnight
2. Wait for the cron job to execute
3. **Expected:** User academic years are updated correctly

### Test 2: Manual Trigger (Should PASS ✅)
1. Go to backend code
2. Temporarily expose manual trigger endpoint
3. Trigger cron job manually
4. **Expected:** User academic years are updated immediately

## 📊 What to Check

### In Backend Logs:
- ✅ Check for cron job execution logs
- ✅ Check for user updates logs

### In MongoDB Database:
```javascript
// Check users collection
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 2, // Should be incremented
  academicYearStart: ISODate("2023-11-06T..."),
  ...
}
```

## 🔧 Debugging

### If Cron Job Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "Cron job started"
   Should see: "Updating academic years for volunteers"
   Should see: "User John Doe academic year updated to 2"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   GET http://localhost:4000/api/dev/update-years
   ```

3. **Check MongoDB:**
   - Verify user documents are updated with correct `currentYear`

### Common Issues:

| Issue | Solution |
|-------|----------|
| Cron job not running | Check if cron is enabled and running in the server |
| User year not updating | Check cron job logic and database update queries |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Simulate Year Progression:

**Method 1: Manual Database Edit**
```javascript
// In MongoDB Compass or Shell
db.users.updateMany(
  {},
  { 
    $inc: { currentYear: 1 } 
  }
)
// All users' currentYear should increment by 1
```

**Method 2: Wait for Cron Job**
- Cron runs daily at midnight (00:00)
- Check backend logs next day for update confirmation

**Method 3: Trigger Manually** (Development Only)
```javascript
// In backend, create temp route:
app.get('/api/dev/update-years', async (req, res) => {
  const result = await manualAcademicYearUpdate()
  res.json(result)
})
// Visit: http://localhost:4000/api/dev/update-years
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Cron job runs daily and updates user academic years
- [ ] Manual trigger works as expected
- [ ] Backend logs show cron job execution and user updates

---

# System Documentation

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. View Documentation
- Go to http://localhost:5173/docs
- Browse through the documentation sections:
  - Overview
  - Registration System
  - Events System
  - Admin Panel
  - API Endpoints
  - Database Schema
  - Cron Job

## 📚 Documentation Structure

### Overview
- System architecture
- Technologies used
- Setup instructions

### Registration System
- Registration number format
- Validation rules
- Success and error messages
- Database schema for users
- API endpoints for registration

### Events System
- Event creation and management
- Event data model
- API endpoints for events

### Admin Panel
- Admin functionalities
- User and event management
- Access control

### API Endpoints
- List of all API endpoints
- Request and response examples
- Error codes and messages

### Database Schema
- MongoDB collections and documents
- Field types and validation

### Cron Job
- Cron job purpose and functionality
- Manual trigger instructions
- Logs and monitoring

## 🔧 Debugging

### If Documentation Not Working:

1. **Check Frontend Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

2. **Check Network Tab:**
   - Open DevTools > Network
   - Refresh documentation page
   - Check for any failed requests

3. **Check Backend Logs:**
   - Ensure backend is running and accessible
   - Check for any error messages in the terminal

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Page not found" | Check if the documentation server is running |
| "Failed to load resource" | Check network connection and server status |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## ✅ Success Checklist

After implementing, verify:
- [ ] Documentation is accessible and displays correctly
- [ ] All links and references are working
- [ ] Code examples are correct and functional
- [ ] Error messages and troubleshooting tips are helpful

---

# Testing Checklist

## Registration System
- [ ] Test valid and invalid registration numbers
- [ ] Test registration form fields and validations
- [ ] Test backend registration API
- [ ] Test MongoDB user document creation
- [ ] Test frontend and backend integration

## Events System
- [ ] Test event creation form and validations
- [ ] Test backend event API
- [ ] Test MongoDB event document creation
- [ ] Test frontend and backend integration

## Admin Panel
- [ ] Test admin login and access control
- [ ] Test user and event management functions
- [ ] Test backend admin APIs
- [ ] Test MongoDB user and event document updates
- [ ] Test frontend and backend integration

## Notifications System
- [ ] Test notifications fetching and display
- [ ] Test backend notifications API
- [ ] Test MongoDB notifications document creation
- [ ] Test frontend and backend integration

## Cron Job
- [ ] Test cron job execution and user updates
- [ ] Test manual trigger of cron job
- [ ] Test backend cron job logs
- [ ] Test MongoDB user document updates
- [ ] Test frontend and backend integration

## Documentation
- [ ] Test accessibility and correctness of documentation
- [ ] Test all links and references
- [ ] Test code examples and troubleshooting tips

---

# Troubleshooting

## Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| "Registration number not found" | Use one of the valid test numbers listed above |
| "Already registered" | That registration number was used, try a different one |
| Field not showing | Make sure "Volunteer" role is selected |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |
| "Invalid email or password" | Check admin credentials in database |
| "Access denied" | Ensure user is an admin in the database |
| Data not showing | Check if data exists in users/events collections |
| Cron job not running | Check if cron is enabled and running in the server |
| User year not updating | Check cron job logic and database update queries |
| "Page not found" | Check if the documentation server is running |
| "Failed to load resource" | Check network connection and server status |

## When to Seek Help
- If you encounter an issue that you cannot resolve using the troubleshooting tips
- If you believe there is a bug in the system
- If you have suggestions for improvements or new features

## How to Seek Help
- Contact the development team via email or messaging platform
- Provide a detailed description of the issue or suggestion
- Include steps to reproduce the issue, if applicable
- Be responsive to follow-up questions and requests for more information

---

# Feedback and Improvements

## We Value Your Feedback!
- Please let us know about your experience testing the system
- Report any issues, bugs, or suggestions for improvement
- Your feedback will help us enhance the system and provide a better user experience

## How to Provide Feedback
- Contact the development team via email or messaging platform
- Provide a detailed description of your feedback
- Include screenshots or screen recordings, if applicable
- Be specific about the steps to reproduce any issues

## What Happens to Your Feedback
- We will review and prioritize your feedback
- We will communicate any necessary follow-up actions or questions
- We will keep you updated on the status of your feedback and any resulting improvements

---

# Thank You for Your Participation!

## We Appreciate Your Help in Testing the System
- Your testing and feedback are invaluable to us
- Together, we can ensure the system is robust, user-friendly, and meets the needs of all users

## Next Steps
- Continue testing the system using the provided test cases and scenarios
- Report any issues, bugs, or suggestions for improvement
- Stay engaged and provide feedback throughout the testing process

## Stay Informed
- Keep an eye out for updates and announcements from the development team
- Join the project meetings or discussions, if applicable
- Review the documentation and release notes for new features and changes

---

# 🎯 Testing the Registration Number System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Registration Numbers

Use any of these valid registration numbers to create a volunteer account:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Registration (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Sign Up" or "Get Started"
3. Fill in:
   - Name: `John Doe`
   - Email: `john@test.com`
   - Password: `password123`
   - Account Type: **Volunteer**
   - Registration Number: `231FA04534`
4. Click "Sign up"
5. **Expected:** Account created successfully, redirected to dashboard

### Test 2: Invalid Format - Too Short (Should FAIL ❌)
1. Try registration number: `231FA0453` (only 9 characters)
2. **Expected:** Error "Must be exactly 10 characters"

### Test 3: Invalid Format - Not Enough Letters (Should FAIL ❌)
1. Try registration number: `2314504534` (only 1 letter)
2. **Expected:** Error "Must contain at least 2 letters"

### Test 4: Invalid Format - Not Enough Numbers (Should FAIL ❌)
1. Try registration number: `ABCDEFGHIJ` (only 2 numbers)
2. **Expected:** Error "Must contain at least 3 numbers"

### Test 5: Invalid Format - Wrong Pattern (Should FAIL ❌)
1. Try registration number: `1234ABCDEF`
2. **Expected:** Error "Format should be like: 231FA04534"

### Test 6: Not in Database (Should FAIL ❌)
1. Try registration number: `999XX99999` (valid format but not in database)
2. **Expected:** Error "Registration number not found in university records"

### Test 7: Already Used (Should FAIL ❌)
1. Create account with `231FA04534`
2. Try to create another account with same `231FA04534`
3. **Expected:** Error "Registration number already registered"

### Test 8: Organizer/NGO Signup (No Registration Number) ✅
1. Select Account Type: **Organizer** or **NGO**
2. **Expected:** Registration number field should NOT appear
3. Can sign up without registration number

### Test 9: Check Academic Year
1. Create account with `231FA04534`
2. Login and go to profile
3. **Expected:** currentYear should be 1 (first year)

1. Create account with `221FA04001`
2. Login and go to profile
3. **Expected:** currentYear should be 2 (second year)

### Test 10: Year Auto-Update on Login
1. Create volunteer account
2. Manually change `academicYearStart` in database to 1 year ago
3. Logout and login again
4. **Expected:** currentYear should increment by 1

## 📊 What to Check

### In Frontend Signup Form:
- ✅ Registration number field appears only for Volunteers
- ✅ Input converts to uppercase automatically
- ✅ Real-time validation shows errors
- ✅ Format helper text displayed
- ✅ Red border on invalid input
- ✅ Cannot submit with invalid registration number

### In Backend Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673b8f3c...",
    "name": "John Doe",
    "email": "john@test.com",
    "role": "Volunteer",
    "registrationNumber": "231FA04534",
    "currentYear": 1,
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check user document
{
  name: "John Doe",
  email: "john@test.com",
  role: "Volunteer",
  registrationNumber: "231FA04534",
  currentYear: 1,
  academicYearStart: ISODate("2024-11-06T..."),
  ...
}
```

## 🔧 Debugging

### If Registration Number Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding valid registration numbers..."
   Should see: "✅ Successfully added 23 registration numbers"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/auth/register
   Content-Type: application/json
   
   {
     "name": "Test User",
     "email": "test@test.com",
     "password": "password123",
     "role": "Volunteer",
     "registrationNumber": "231FA04534"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the register request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Registration number not found" | Use one of the valid test numbers listed above |
| "Already registered" | That registration number was used, try a different one |
| Field not showing | Make sure "Volunteer" role is selected |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |

## 📝 Manual Database Testing

### Add More Registration Numbers:

**Option 1: Edit Seed File**
```javascript
// backend/seed/seedRegistrations.js
const testRegistrationNumbers = [
  // Add your custom numbers here
  '231FA09999',
  '231CS88888',
]
```

**Option 2: Use MongoDB Compass**
1. Connect to your database
2. Go to `users` collection
3. Manually add registration number to a user document

**Option 3: API Endpoint (Future)**
Create an admin endpoint to add valid registration numbers:
```javascript
POST /api/admin/registration-numbers
{
  "registrationNumbers": ["231FA09999", "231CS88888"]
}
```

## ✅ Success Checklist

After implementing, verify:
- [ ] Volunteer signup requires registration number
- [ ] Registration number format validated (10 chars, 3+ numbers, 2+ letters)
- [ ] Only valid registration numbers accepted
- [ ] Duplicate registration numbers rejected
- [ ] Academic year extracted correctly from registration number
- [ ] Organizer/NGO signup doesn't require registration number
- [ ] User profile shows registration number and current year
- [ ] Cron job running (check backend logs)
- [ ] Year updates on login for volunteers
- [ ] Error messages clear and helpful

## 🎓 Academic Year Testing

### Simulate Year Progression:

**Method 1: Manual Database Edit**
```javascript
// In MongoDB Compass or Shell
db.users.updateOne(
  { email: "john@test.com" },
  { 
    $set: { 
      academicYearStart: new Date("2023-01-01") 
    } 
  }
)
// Now login - year should auto-update to 2
```

**Method 2: Wait for Cron Job**
- Cron runs daily at midnight (00:00)
- Check backend logs next day for update confirmation

**Method 3: Trigger Manually** (Development Only)
```javascript
// In backend, create temp route:
app.get('/api/dev/update-years', async (req, res) => {
  const result = await manualAcademicYearUpdate()
  res.json(result)
})
// Visit: http://localhost:4000/api/dev/update-years
```

## 📚 Documentation

For complete system documentation, see:
- `REGISTRATION_SYSTEM.md` - Full technical documentation
- `backend/utils/registrationValidator.js` - Validation logic
- `backend/models/User.js` - User schema with volunteer fields
- `backend/controllers/authController.js` - Registration endpoint

## 🎉 Demo Scenario

**Complete Registration Flow:**

1. **As a Student:**
   - I am a student with registration number `231FA04534`
   - I go to the CVMP website
   - I click "Sign Up"
   - I select "Volunteer" as account type
   - I see a "Registration Number" field
   - I enter my registration number
   - System validates format in real-time
   - I fill other details and submit
   - Account created successfully!

2. **Behind the Scenes:**
   - Backend validates format (10 chars, 3 numbers, 2 letters)
   - Checks if `231FA04534` exists in valid numbers database
   - Verifies it's not already used
   - Extracts year: `23` → Year 1 (current first year)
   - Creates user with registration number and year
   - Sets `academicYearStart` to today

3. **One Year Later:**
   - Cron job runs at midnight
   - Checks all volunteers
   - Finds my account is 365+ days old
   - Updates my `currentYear` from 1 to 2
   - I'm now a second-year student!

---

**Happy Testing! 🚀**

If you encounter any issues, check:
1. Backend logs in terminal
2. Browser console for errors
3. Network tab for API responses
4. MongoDB for user documents

---

# Events System

## Quick Start Guide

### 1. Both Servers Running ✅
- **Backend:** http://localhost:4000
- **Frontend:** http://localhost:5173

### 2. Test Event Creation

Use any of these valid registration numbers to create an event:

#### ⭐ Recommended for Testing:
- `231FA04534` (2023 batch, Year 1)
- `231FA04535` (2023 batch, Year 1)
- `221FA04001` (2022 batch, Year 2)
- `211FA04100` (2021 batch, Year 3)

#### Full List of Valid Numbers:
```
2023 Batch (Year 1):
231FA04534, 231FA04535, 231FA04536, 231FA04537, 231FA04538
231FA04539, 231FA04540, 231CS12345, 231EC67890, 231ME11223

2022 Batch (Year 2):
221FA04001, 221FA04002, 221FA04003, 221CS22334, 221EC44556

2021 Batch (Year 3):
211FA04100, 211FA04101, 211FA04102, 211CS55667, 211EC77889

2020 Batch (Year 4):
201FA03999, 201FA03998, 201CS99887
```

## 🧪 Test Cases

### Test 1: Valid Event Creation (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Volunteer Orientation`
   - Description: `Introduction to volunteering`
   - Date Start: `2023-12-01`
   - Date End: `2023-12-02`
   - Time: `10:00 AM`
   - Location: `Room 101`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

### Test 2: Invalid Date Range (Should FAIL ❌)
1. Try:
   - Date Start: `2023-12-02`
   - Date End: `2023-12-01` (ends before it starts)
2. **Expected:** Error "End date must be after start date"

### Test 3: Missing Required Fields (Should FAIL ❌)
1. Leave out:
   - Title
   - Date Start
2. **Expected:** Error "Title is required", "Start date is required"

### Test 4: Invalid Date Format (Should FAIL ❌)
1. Try:
   - Date Start: `12/01/2023` (MM/DD/YYYY)
   - Date End: `02-12-2023` (DD-MM-YYYY)
2. **Expected:** Error "Invalid date format, use YYYY-MM-DD"

### Test 5: Past Date (Should FAIL ❌)
1. Try:
   - Date Start: `2020-01-01` (in the past)
   - Date End: `2020-01-02`
2. **Expected:** Error "Event date must be in the future"

### Test 6: Organizer Not Found (Should FAIL ❌)
1. Try to create an event with:
   - Organizer: `Jane Doe` (not in the database)
2. **Expected:** Error "Organizer not found"

### Test 7: Successful Event Creation with Valid Data (Should PASS ✅)
1. Go to http://localhost:5173
2. Click "Create Event" or "New Event"
3. Fill in:
   - Title: `Community Service Day`
   - Description: `A day of community service activities`
   - Date Start: `2024-01-15`
   - Date End: `2024-01-15`
   - Time: `9:00 AM`
   - Location: `Main Hall`
   - Organizer: `John Doe`
4. Click "Create Event"
5. **Expected:** Event created successfully, visible in event list

## 📊 What to Check

### In Frontend Event Form:
- ✅ All required fields are present
- ✅ Dates are picked using a date picker
- ✅ Time is picked using a time picker
- ✅ Organizer is selected from a list
- ✅ Real-time validation shows errors
- ✅ Success message after event creation
- ✅ Event appears in the event list

### In Backend Response:
```json
{
  "event": {
    "id": "673b8f3c...",
    "title": "Volunteer Orientation",
    "description": "Introduction to volunteering",
    "dateStart": "2023-12-01T10:00:00Z",
    "dateEnd": "2023-12-02T10:00:00Z",
    "location": "Room 101",
    "organizer": {
      "id": "123abc...",
      "name": "John Doe",
      "organizationName": "CVMP"
    },
    "status": "active",
    ...
  }
}
```

### In MongoDB Database:
```javascript
// Check event document
{
  title: "Volunteer Orientation",
  description: "Introduction to volunteering",
  dateStart: ISODate("2023-12-01T10:00:00Z"),
  dateEnd: ISODate("2023-12-02T10:00:00Z"),
  location: "Room 101",
  organizer: ObjectId("123abc..."),
  status: "active",
  ...
}
```

## 🔧 Debugging

### If Event Creation Not Working:

1. **Check Backend Logs:**
   ```
   Should see: "🌱 Seeding initial events..."
   Should see: "✅ Successfully added 10 events"
   ```

2. **Test Backend API Directly:**
   ```bash
   # Using curl or Postman
   POST http://localhost:4000/api/events
   Content-Type: application/json
   
   {
     "title": "Test Event",
     "description": "Testing event creation",
     "dateStart": "2023-12-01T10:00:00Z",
     "dateEnd": "2023-12-02T10:00:00Z",
     "location": "Room 101",
     "organizer": "John Doe"
   }
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any error messages

4. **Check Network Tab:**
   - Open DevTools > Network
   - Submit form
   - Click on the create event request
   - Check Response tab for error details

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Organizer not found" | Ensure organizer exists in the database |
| "Invalid date format" | Use YYYY-MM-DD format for dates |
| "Event date must be in the future" | Choose a future date for the event |
| Field not showing | Make sure all required fields are filled |
| Backend error | Check backend terminal for error logs |
| Network error | Ensure backend is running on port 4000 |
