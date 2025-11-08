# MongoDB Atlas Setup Instructions

## ⚠️ Connection Issue Detected

The backend is having trouble connecting to MongoDB Atlas. This is usually due to one of these reasons:

### 1. IP Whitelist Configuration ✅ **MOST COMMON**

MongoDB Atlas blocks all connections by default. You need to whitelist your IP address:

**Steps to fix:**
1. Go to [MongoDB Atlas Dashboard](https://cloud.mongodb.com/)
2. Click on your Cluster: **Cluster0**
3. Click **"Network Access"** (left sidebar)
4. Click **"Add IP Address"**
5. Select **"Allow Access from Anywhere"** (0.0.0.0/0)
   - Or add your current IP address specifically
6. Click **"Confirm"**
7. Wait 1-2 minutes for the change to take effect

### 2. Username/Password Verification

**Current credentials in `.env`:**
- Username: `admin`
- Password: `1234`

**To verify/update:**
1. Go to MongoDB Atlas Dashboard
2. Click **"Database Access"** (left sidebar)
3. Check if user `admin` exists
4. If password is different, either:
   - Update the password in MongoDB Atlas to `1234`
   - OR update `.env` file with correct password

### 3. Connection String Format

Your current connection string:
```
mongodb+srv://admin:1234@cluster0.7sr6l8w.mongodb.net/cvmp
```

**To get the correct connection string:**
1. Go to MongoDB Atlas Dashboard
2. Click **"Connect"** on your Cluster0
3. Select **"Connect your application"**
4. Copy the connection string
5. Replace `<password>` with your actual password
6. Replace `<database>` with `cvmp`
7. Update `.env` file

---

## Quick Fix Steps

### Option A: Allow All IPs (For Development)

```bash
1. MongoDB Atlas → Network Access → Add IP Address
2. Select "Allow Access from Anywhere" (0.0.0.0/0)
3. Click Confirm
4. Wait 2 minutes
5. Run: npm start
```

### Option B: Use Local MongoDB (Temporary)

If you can't access MongoDB Atlas right now, use local MongoDB:

1. Install MongoDB locally:
   - Download: https://www.mongodb.com/try/download/community
   - Or use: `choco install mongodb` (if you have Chocolatey)

2. Update `.env`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/cvmp
```

3. Start MongoDB service:
```bash
# Windows: Services → MongoDB → Start
# Or: net start MongoDB
```

4. Run seed script:
```bash
npm run seed
```

---

## Test Connection

After fixing the whitelist or credentials:

```bash
# 1. Test connection with seed script
cd backend
node seed/seed.js

# 2. If successful, start the server
npm start
```

---

## Verify in MongoDB Atlas

After seeding successfully, verify the data:

1. Go to MongoDB Atlas Dashboard
2. Click **"Browse Collections"** on Cluster0
3. You should see database `cvmp` with 4 collections:
   - users
   - events
   - registrations
   - attendances

---

## Still Having Issues?

### Check Node.js Version
```bash
node --version
# Should be v14 or higher
```

### Check Network
```bash
ping cluster0.7sr6l8w.mongodb.net
# Should respond
```

### Alternative: Create New Database User

1. MongoDB Atlas → Database Access
2. Add New Database User
3. Username: `cvmpuser`
4. Password: `cvmp2025secure`
5. Role: Atlas Admin
6. Update `.env`:
```env
MONGO_URI=mongodb+srv://cvmpuser:cvmp2025secure@cluster0.7sr6l8w.mongodb.net/cvmp?retryWrites=true&w=majority
```

---

## Contact Support

If none of the above works, please share:
1. Screenshot of MongoDB Atlas Network Access page
2. Screenshot of Database Access page
3. Your public IP address (google "what is my ip")

---

**Most likely fix: Add 0.0.0.0/0 to Network Access whitelist! ✅**
