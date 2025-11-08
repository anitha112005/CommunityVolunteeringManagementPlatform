# 🎮 CVMP Gamification System Documentation

## Overview
The CVMP platform now features a comprehensive gamification system inspired by CodeChef's rating model. Volunteers earn rating points and badges by completing events, with **Skilled Events** yielding higher rewards than **Regular Events**.

---

## 📊 Core Features

### 1. **Volunteer Rating System**
- **Starting Rating**: Every volunteer begins with 1000 rating points
- **Rating Formula**: `RatingChange = BaseGain × WeightFactor`
  - **Base Gain**: 15 points per event
  - **Weight Factors**:
    - Regular Event: 1.0x - 1.3x (based on hours contributed)
    - Skilled Event: 1.5x - 2.0x (based on hours contributed)
  
**Example Calculations:**
- Regular Event (4 hours): +15 points
- Skilled Event (6 hours): +25 to +30 points
- Long Regular Event (8 hours): +20 points

### 2. **Badge System**
Volunteers earn badges across multiple tiers: **Bronze → Silver → Gold → Platinum → Diamond**

#### Badge Categories:

**🎉 Event Enthusiast**
- Bronze: 5+ total events (50 bonus points)
- Silver: 15+ total events (100 bonus points)
- Gold: 30+ total events (200 bonus points)
- Platinum: 50+ total events (350 bonus points)
- Diamond: 100+ total events (500 bonus points)

**🎯 Skill Master**
- Bronze: 3+ skilled events (75 bonus points)
- Silver: 10+ skilled events (150 bonus points)
- Gold: 20+ skilled events (300 bonus points)
- Platinum: 35+ skilled events (500 bonus points)
- Diamond: 50+ skilled events (750 bonus points)

**⏰ Time Contributor**
- Bronze: 10+ hours (40 bonus points)
- Silver: 50+ hours (120 bonus points)
- Gold: 100+ hours (250 bonus points)
- Platinum: 200+ hours (400 bonus points)
- Diamond: 500+ hours (800 bonus points)

**📈 Rating Climber**
- Bronze: 1100+ rating (50 bonus points)
- Silver: 1200+ rating (100 bonus points)
- Gold: 1300+ rating (200 bonus points)
- Platinum: 1400+ rating (350 bonus points)
- Diamond: 1500+ rating (500 bonus points)

### 3. **Leaderboard**
- Global ranking based on volunteer rating
- Displays top 100 volunteers
- Shows rank, name, profile photo, rating, events, hours, and badges
- Highlights current user's position
- Real-time updates after event completion

### 4. **Rating History**
- Tracks every rating change with timestamp
- Records event type, rating change, previous/new rating
- Powers the rating graph visualization
- Audit trail for all point awards

---

## 🔧 Technical Implementation

### Backend Architecture

#### Models

**User Model** (`backend/models/User.js`)
```javascript
{
  volunteerRating: Number (default: 1000),
  totalPoints: Number (default: 0),
  badges: [{
    badgeId: String,
    name: String,
    tier: 'Bronze'|'Silver'|'Gold'|'Platinum'|'Diamond',
    description: String,
    icon: String,
    earnedAt: Date
  }],
  regularEventsCompleted: Number (default: 0),
  skilledEventsCompleted: Number (default: 0)
}
```

**RatingHistory Model** (`backend/models/RatingHistory.js`)
```javascript
{
  volunteerId: ObjectId,
  eventId: ObjectId,
  eventType: 'Regular Event' | 'Skilled Event',
  ratingChange: Number,
  previousRating: Number,
  newRating: Number,
  reason: 'Event Completion' | 'Badge Award' | 'Penalty' | 'Bonus',
  hoursContributed: Number,
  date: Date
}
```

#### Controllers

**Gamification Controller** (`backend/controllers/gamificationController.js`)

**Key Functions:**
1. `awardPointsAndBadges(req, res)`
   - Triggered when attendance is verified
   - Calculates rating change based on event type and hours
   - Updates volunteer stats
   - Checks and awards badges
   - Creates RatingHistory entry
   - Sends badge notifications

2. `getGamificationStats(req, res)`
   - Returns volunteer's rating, rank, badges, rating history
   - Used for dashboard and rating graph

3. `getLeaderboard(req, res)`
   - Returns top volunteers sorted by rating
   - Supports pagination

4. `getBadgeProgress(req, res)`
   - Returns progress toward next tier for each badge
   - Shows percentage completion

#### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/gamification/award` | ✅ | Award points after event completion |
| GET | `/api/gamification/stats` | ✅ | Get volunteer's gamification stats |
| GET | `/api/gamification/leaderboard` | ❌ | Get global leaderboard |
| GET | `/api/gamification/badges/progress` | ✅ | Get badge progress |

### Frontend Architecture

#### Components

**RatingGraph** (`src/components/RatingGraph.jsx`)
- Line chart showing rating progression over time
- Hover tooltip with event details
- Color-coded by event type
- Displays current rating and global rank
- Quick stats cards

**BadgesPanel** (`src/components/BadgesPanel.jsx`)
- Grid layout of all badge categories
- Shows earned badges with tier colors
- Progress bars for next tier
- Percentage completion indicators

**Leaderboard** (`src/components/Leaderboard.jsx`)
- Top volunteers ranked by rating
- Profile photos and stats
- Highlights current user
- Medal icons for top 3

**GamificationDashboard** (`src/pages/GamificationDashboard.jsx`)
- Tabbed interface: Overview | Badges | Leaderboard
- Combines all gamification components
- Info section explaining rating system

#### Routes

| Path | Role | Component |
|------|------|-----------|
| `/gamification` | Volunteer | GamificationDashboard |

---

## 🎯 User Workflows

### For Volunteers

#### 1. **View Rating & Stats**
   1. Navigate to sidebar → 🎮 Gamification
   2. View current rating and global rank
   3. See rating graph progression
   4. Check earned badges and progress

#### 2. **Earn Rating Points**
   1. Register for an event
   2. Get approved by organizer
   3. Attend event and check-in/check-out
   4. Organizer verifies attendance
   5. Rating automatically updated
   6. Notification sent for badge awards

#### 3. **Compete on Leaderboard**
   1. Navigate to Leaderboard tab
   2. View top 100 volunteers
   3. See your current rank
   4. Check competitors' stats

### For Organizers

#### 1. **Award Points to Volunteers**
   - Currently triggered automatically after attendance verification
   - Future: Manual award endpoint for bonus points

---

## 🚀 Integration Guide

### Triggering Rating Awards

**Option 1: Automatic (Current Implementation)**
The rating is awarded automatically when:
1. Attendance record status is "present"
2. Both check-in and check-out times are recorded
3. Backend calls `awardPointsAndBadges()` after attendance verification

**Option 2: Manual Integration (For Attendance Controller)**
```javascript
import { awardPointsAndBadges } from '../controllers/gamificationController.js'

// After verifying attendance
await awardPointsAndBadges(req, res)
```

### Adding New Badge Types

Edit `BADGE_DEFINITIONS` in `backend/controllers/gamificationController.js`:

```javascript
NEW_BADGE: {
  badgeId: 'NEW_BADGE',
  name: 'Badge Name',
  description: 'Badge description',
  icon: '🏅',
  tiers: [
    { tier: 'Bronze', criteria: 5, points: 50 },
    { tier: 'Silver', criteria: 15, points: 100 }
  ]
}
```

Then add check logic in `checkAndAwardBadges()` function.

---

## 📈 Analytics & Insights

### Available Metrics
- Total volunteer rating distribution
- Average rating per volunteer
- Most earned badges
- Rating changes over time
- Event type completion ratio (Regular vs Skilled)

### Future Enhancements
- Daily streak tracking
- Contest participation system
- Seasonal rating resets
- Team-based competitions
- Skill-specific badges
- Rating decay for inactivity

---

## 🔒 Security & Validation

1. **Rating Integrity**
   - Unique constraint: One rating award per volunteer per event
   - Attendance must be verified before rating award
   - Historical records immutable after creation

2. **Badge Awards**
   - Server-side validation of criteria
   - Automatic detection to prevent duplicates
   - Audit trail via RatingHistory

3. **Leaderboard**
   - Public endpoint (no sensitive data exposed)
   - Read-only access
   - Cached for performance

---

## 🐛 Troubleshooting

### Common Issues

**1. Rating Not Updating**
- Check attendance is marked as "present"
- Verify both check-in and check-out times exist
- Check RatingHistory for existing entry (prevents duplicates)
- View backend logs for errors

**2. Badges Not Appearing**
- Ensure criteria are met (check volunteer stats)
- Verify badge logic in `checkAndAwardBadges()`
- Check notification creation

**3. Leaderboard Not Loading**
- Verify MongoDB connection
- Check if volunteers have rating data
- Inspect browser console for API errors

### Debug Commands

```bash
# Check RatingHistory for a volunteer
db.ratinghistories.find({ volunteerId: ObjectId("...") })

# Check User's gamification fields
db.users.findOne({ _id: ObjectId("...") }, { volunteerRating: 1, badges: 1, totalPoints: 1 })

# View leaderboard data
db.users.find({ role: 'Volunteer' }).sort({ volunteerRating: -1 }).limit(10)
```

---

## 📊 Database Indexes

Optimized indexes for performance:

```javascript
// User Model
{ volunteerRating: -1 }  // For leaderboard sorting

// RatingHistory Model
{ volunteerId: 1, date: -1 }  // For rating graph queries
{ eventId: 1, volunteerId: 1 }  // Unique constraint
```

---

## 🎨 UI/UX Highlights

### Color Scheme
- **Rating Display**: Indigo (#6366f1)
- **Positive Change**: Green (#10b981)
- **Negative Change**: Red (#ef4444)
- **Regular Events**: Green (#10b981)
- **Skilled Events**: Purple gradient (#667eea → #764ba2)

### Badge Tier Colors
- Bronze: Orange gradient
- Silver: Gray gradient
- Gold: Yellow gradient
- Platinum: Cyan gradient
- Diamond: Blue gradient

### Icons
- 🎮 Gamification Hub
- 🏆 Badges
- 🥇 Leaderboard
- 📈 Rating Climber
- 🎉 Event Enthusiast
- 🎯 Skill Master
- ⏰ Time Contributor

---

## 📝 Future Roadmap

### Phase 1: Core System ✅
- [x] Rating calculation
- [x] Badge system
- [x] Leaderboard
- [x] Rating graph
- [x] Frontend UI

### Phase 2: Enhancements (Next)
- [ ] Daily streak tracking
- [ ] Rating change notifications with details
- [ ] Export rating history to PDF
- [ ] Monthly leaderboard resets
- [ ] Skill-specific ratings

### Phase 3: Advanced Features
- [ ] Contests and challenges
- [ ] Team leaderboards
- [ ] Peer-to-peer ratings
- [ ] Achievement unlocks
- [ ] Rating predictions

---

## 🤝 Contributing

To add new features to the gamification system:

1. **Backend**: Update controllers and models in `backend/controllers/gamificationController.js`
2. **Frontend**: Create React components in `src/components/`
3. **Routes**: Add API endpoints in `backend/routes/gamification.js`
4. **UI**: Update `GamificationDashboard.jsx` with new tabs or sections
5. **Documentation**: Update this README with your changes

---

## 📞 Support

For issues or questions about the gamification system:
- Check this documentation first
- Review backend logs for errors
- Inspect RatingHistory and User collections
- Contact the development team

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Author**: CVMP Development Team
