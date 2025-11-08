# Organizer Registration Number Update

## Summary
Extended the registration number and academic year system to include **Organizers** in addition to Volunteers.

## Changes Made

### 1. Backend - User Model (`backend/models/User.js`)
- **Updated**: `registrationNumber` validation to accept both `Volunteer` and `Organizer` roles
- **Updated**: Comment changed from "Volunteer-Specific Fields" to "Registration Number & Academic Year (Volunteers and Organizers)"
- **Impact**: Both roles now require and validate registration numbers

### 2. Backend - Auth Controller (`backend/controllers/authController.js`)
- **Updated**: `register()` function to require registration number for both Volunteers and Organizers
- **Updated**: Error message dynamically includes role name: "Registration number is required for ${role.toLowerCase()}s"
- **Updated**: Registration validation applies to both roles
- **Impact**: Organizers must provide valid registration numbers during signup

### 3. Backend - Cron Job (`backend/utils/cronJobs.js`)
- **Updated**: `startAcademicYearUpdateJob()` to query users with role in `['Volunteer', 'Organizer']`
- **Updated**: `manualAcademicYearUpdate()` to include both roles
- **Updated**: Comments changed from "volunteers" to "volunteers and organizers"
- **Impact**: Academic year automatically increments for both Volunteers and Organizers

### 4. Frontend - Signup Page (`src/pages/AuthSignup.jsx`)
- **Updated**: Registration number field now shows for both `Volunteer` and `Organizer` roles
- **Updated**: Validation applies when `userRole === 'Volunteer' || userRole === 'Organizer'`
- **Updated**: Comment changed from "Only for Volunteers" to "For Volunteers and Organizers"
- **Impact**: Organizers see and must fill registration number during signup

### 5. Frontend - Profile Page (`src/pages/ProfilePage.jsx`)
- **Updated**: Profile header info section now displays for Organizers
- **Added**: Organizer profile shows:
  - Registration Number
  - Current Year
  - Organization Name (if provided)
- **Updated**: Form fields section shows registration fields for both roles
- **Impact**: Organizers can view their registration number and year in profile

## Feature Details

### Registration Number System for Organizers
1. **Format**: 10 characters, minimum 3 numbers and 2 letters (e.g., `231FA04534`)
2. **Validation**: Same format validation as volunteers
3. **Database Check**: Must exist in the valid registration numbers database
4. **Duplicate Prevention**: Each registration number can only be used once
5. **Academic Year**: Auto-calculated from registration number prefix (e.g., `23` → Year 1)

### Academic Year Auto-Increment
- **Cron Job**: Runs daily at midnight (00:00)
- **Logic**: Checks if `academicYearStart` date is ≥365 days ago
- **Update**: Increments `currentYear` by 1 (max 5)
- **Applies To**: Both Volunteers and Organizers
- **Manual Trigger**: Available via `manualAcademicYearUpdate()` function

### Profile Display
**Volunteer Profile:**
- Blue info box with Registration Number + Current Year

**Organizer Profile:**
- Yellow info box with Registration Number + Current Year + Organization Name
- Three-column layout if organization name is provided
- Two-column layout if no organization name

## Testing Checklist

### Signup Flow
- [ ] Select "Organizer" role during signup
- [ ] Registration number field appears
- [ ] Enter valid registration number (e.g., `231FA04534`)
- [ ] Format validation works (10 chars, 3 numbers, 2 letters)
- [ ] Invalid format shows error message
- [ ] Duplicate registration number is rejected
- [ ] Signup successful with valid registration number

### Profile View
- [ ] Login as Organizer
- [ ] Navigate to Profile page
- [ ] Registration number displays correctly (read-only)
- [ ] Current year displays correctly (read-only)
- [ ] Organization name displays (if provided)
- [ ] Profile score calculates correctly
- [ ] Helper text shows: "Your year automatically updates after each academic year"

### Academic Year Update
- [ ] Check cron job logs: "Academic year update cron job started"
- [ ] Manually test by setting `academicYearStart` to 1 year ago in database
- [ ] Login as organizer
- [ ] Verify `currentYear` incremented by 1
- [ ] Verify year displays as "Year 2" (or appropriate year)

### Dashboard View
- [ ] Organizer dashboard shows correct stats
- [ ] Profile score reflects actual completion
- [ ] No Register button visible on event cards (from previous update)

## Database Updates Needed

If you have existing Organizer accounts without registration numbers:

```javascript
// Option 1: Manually add registration numbers via MongoDB
db.users.updateOne(
  { email: "organizer@example.com" },
  { 
    $set: { 
      registrationNumber: "231FA04534",
      currentYear: 1,
      academicYearStart: new Date()
    }
  }
)

// Option 2: Create new organizer accounts with registration numbers
// Use the signup form with a valid registration number
```

## Notes
- NGO and Admin roles do NOT require registration numbers
- Only Volunteers and Organizers are affected by this change
- All 23 seeded test registration numbers work for both roles
- Year can range from 1 to 5 (undergraduate students)
- Academic year increments automatically every 365 days
