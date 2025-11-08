# CVMP Database Setup Guide

## MongoDB Atlas Configuration

Your backend is now connected to **MongoDB Atlas** cloud database.

### Connection Details
- **Connection String**: `mongodb+srv://admin:1234@cluster0.7sr6l8w.mongodb.net/cvmp`
- **Database Name**: `cvmp`
- **Cluster**: `Cluster0`

---

## Collections Structure

### 1. **users** Collection
Stores all user accounts (Volunteers, Organizers, NGOs, Admins)
```javascript
{
  name: String (required),
  email: String (unique, required),
  passwordHash: String (required),
  role: String (Volunteer/Organizer/NGO/Admin),
  skills: [String],
  interests: [String],
  phone: String,
  address: String,
  totalHours: Number,
  verified: Boolean,
  eventsAttended: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### 2. **events** Collection
Stores all community events
```javascript
{
  title: String (required),
  description: String,
  category: String (Clean-up/Health/Education/Environment/Community Service/Other),
  location: String (required),
  address: String,
  coordinates: { lat: Number, lng: Number },
  dateStart: Date (required),
  dateEnd: Date (required),
  capacity: Number (required),
  organizer: ObjectId (ref: User),
  registeredCount: Number,
  attendedCount: Number,
  status: String (Draft/Published/Ongoing/Completed/Cancelled),
  requiredSkills: [String],
  tags: [String],
  photos: [String],
  impact: {
    people: Number,
    trees: Number,
    wasteCollected: Number,
    hoursContributed: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 3. **registrations** Collection
Tracks volunteer registrations for events
```javascript
{
  event: ObjectId (ref: Event, required),
  user: ObjectId (ref: User, required),
  roleAssigned: String,
  status: String (pending/approved/rejected/waitlisted/cancelled),
  notes: String,
  registeredAt: Date,
  approvedAt: Date,
  approvedBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### 4. **attendances** Collection
Tracks actual attendance and hours contributed
```javascript
{
  event: ObjectId (ref: Event, required),
  user: ObjectId (ref: User, required),
  registration: ObjectId (ref: Registration),
  checkedInAt: Date (required),
  checkedOutAt: Date,
  hoursContributed: Number (auto-calculated),
  checkInMethod: String (QR/manual/NFC),
  verified: Boolean,
  verifiedBy: ObjectId (ref: User),
  notes: String,
  location: { lat: Number, lng: Number },
  createdAt: Date,
  updatedAt: Date
}
```

---

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
The `.env` file is already created with your MongoDB Atlas connection string:
```env
MONGO_URI=mongodb+srv://admin:1234@cluster0.7sr6l8w.mongodb.net/cvmp?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=cvmp_2025_secure_jwt_secret_key_change_in_production
PORT=4000
NODE_ENV=development
```

### 3. Seed the Database
Populate your MongoDB Atlas database with sample data:
```bash
npm run seed
```

This will create:
- ✅ 7 users (Admin, Organizers, NGO, Volunteers)
- ✅ 5 events (various categories)
- ✅ 9 registrations
- ✅ 3 attendance records

### 4. Start the Backend Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server will run on: `http://localhost:4000`

---

## Test Accounts

After seeding, you can login with these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@vignan.edu | password123 |
| Organizer | priya.singh@vignan.edu | password123 |
| NGO | seva@vignan.edu | password123 |
| Volunteer | aisha.khan@vignan.edu | password123 |
| Volunteer | rahul.verma@vignan.edu | password123 |
| Volunteer | sneha.reddy@vignan.edu | password123 |

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth token)

### Events
- `GET /api/events` - List all events
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (Organizer/NGO only)
- `PUT /api/events/:id` - Update event (Organizer/NGO only)
- `DELETE /api/events/:id` - Delete event (Organizer/NGO only)

---

## Verify Database Connection

You can verify the connection using MongoDB Compass or directly in your browser:
1. Open MongoDB Atlas Dashboard
2. Go to Clusters → Cluster0
3. Click "Browse Collections"
4. You should see the `cvmp` database with 4 collections

---

## Indexes

The following indexes are automatically created for better query performance:

**users**:
- `email` (unique)
- `role`

**events**:
- `dateStart`
- `category`
- `status`
- `organizer`

**registrations**:
- `{event, user}` (unique compound)
- `status`

**attendances**:
- `{event, user}` (unique compound)
- `checkedInAt`

---

## Troubleshooting

### Connection Issues
If you get connection errors:
1. Check if MongoDB Atlas IP whitelist includes your IP (0.0.0.0/0 for all IPs)
2. Verify username/password in connection string
3. Ensure your internet connection is active

### Data Not Showing
1. Run `npm run seed` to populate data
2. Check MongoDB Atlas dashboard to verify data exists
3. Restart the backend server

### Authentication Errors
1. Clear browser localStorage
2. Verify JWT_SECRET is set in .env
3. Check token expiry (default 7 days)

---

## Production Notes

Before deploying to production:
1. ✅ Change JWT_SECRET to a secure random string
2. ✅ Update MongoDB password to a strong password
3. ✅ Enable MongoDB Atlas IP whitelist for production servers only
4. ✅ Set NODE_ENV=production
5. ✅ Enable HTTPS on your backend server
6. ✅ Set up proper CORS origins (don't use *)
7. ✅ Add rate limiting middleware
8. ✅ Enable MongoDB Atlas backups

---

## Next Steps

1. ✅ Backend is connected to MongoDB Atlas
2. ✅ Models are enhanced with proper validation and indexes
3. ✅ Seed data is ready to populate
4. ⏭️ Test the API endpoints with Postman or frontend
5. ⏭️ Implement remaining controllers (registrations, attendance)
6. ⏭️ Add file upload for event photos
7. ⏭️ Implement QR code generation for check-ins
8. ⏭️ Add email notifications

---

**Your CVMP backend is now fully configured and ready to use! 🎉**
