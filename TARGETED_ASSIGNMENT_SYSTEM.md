# Targeted Event Assignment System - Implementation Guide

## Overview
This document explains the complete targeted event assignment system where NGOs can assign events to specific organizers, with smart matching algorithms and accept/reject workflows.

## Backend Implementation

### 1. Database Models Enhanced

#### User Model (backend/models/User.js)
Added organizer-specific fields for smart matching:
```javascript
expertise: String (enum: Education, Healthcare, Environment, etc.)
organizerSkills: [String] - Specific skills
capacity: Number - Max events they can handle (default: 5)
currentWorkload: Number - Current active events (default: 0)
performance: Number - Rating 0-100 (default: 100)
operatingAreas: [String] - Locations they operate in
maxDistance: Number - km willing to travel (default: 50)
availability: String (enum: high, medium, low)
```

#### Event Model (backend/models/Event.js)
Added assignment system fields:
```javascript
assignmentType: String (enum: direct, auto, manual, multiple)
assignedOrganizers: [{
  organizerId: ObjectId,
  assignedAt: Date,
  assignedBy: ObjectId,
  status: String (pending/accepted/rejected/completed),
  respondedAt: Date,
  assignedVolunteers: Number,
  assignedLocation: String,
  specificResponsibilities: [String],
  notes: String
}]
visibleToAllOrganizers: Boolean (default: false)
```

### 2. API Endpoints

#### NGO Routes (backend/routes/ngo.js)
- `GET /api/ngo/dashboard` - NGO dashboard data
- `GET /api/ngo/organizers` - All organizers with expertise details
- `POST /api/ngo/suggest-organizers` - Smart organizer suggestions
- `POST /api/ngo/events/:eventId/assign` - Assign organizers to event

#### Organizer Routes (backend/routes/organizer.js)
- `GET /api/organizer/assigned-events` - Get all assigned events
- `POST /api/organizer/events/:eventId/respond` - Accept/reject assignment
- `PUT /api/organizer/profile` - Update organizer expertise/skills

### 3. Smart Assignment Algorithm

Located in `backend/controllers/ngoController.js` - `suggestOrganizersForEvent()`

**Scoring System (100 points total):**
- **Expertise Match (40 points)** - Perfect match gets 40, any expertise gets 10
- **Skills Match (30 points)** - Based on percentage of required skills matched
- **Location Match (20 points)** - Operating in same area gets 20, having areas gets 5
- **Performance (10 points)** - Scaled from performance rating (0-100)
- **Availability Bonus (5 points)** - Based on current workload vs capacity
- **Availability Setting (3 points)** - High availability gets 3, medium gets 1

**Filter Criteria:**
- Organizers must have available capacity (currentWorkload < capacity)
- Only organizers with score ≥ 50 are suggested
- Returns top 5 suggestions sorted by score

**Usage:**
```javascript
POST /api/ngo/suggest-organizers
Body: {
  eventData: {
    expertise: "Education",
    requiredSkills: ["Teaching", "Workshop Management"],
    location: "Mumbai",
    estimatedVolunteers: 50
  }
}

Response: {
  success: true,
  suggestions: [
    {
      _id: "...",
      name: "Organizer Name",
      matchScore: 85,
      matchReasons: [
        "Expertise match: Education",
        "Skills match: Teaching, Workshop Management",
        "Operates in Mumbai area",
        "High performance: 95%"
      ],
      workloadPercentage: 40,
      availableCapacity: 3
    }
  ]
}
```

### 4. Assignment Workflow

1. **NGO Creates Event & Assigns Organizers**
   ```javascript
   POST /api/ngo/events/:eventId/assign
   Body: {
     organizers: [
       {
         organizerId: "...",
         assignedVolunteers: 50,
         assignedLocation: "Mumbai Campus",
         specificResponsibilities: ["Volunteer coordination", "Setup management"],
         notes: "Please arrive 1 hour early"
       }
     ],
     assignmentType: "manual", // or "auto"
     visibleToAllOrganizers: false
   }
   ```

2. **System Creates Notifications**
   - Automatically sends notifications to assigned organizers
   - Notification type: "assignment"
   - Links to the event

3. **Organizer Responds**
   ```javascript
   POST /api/organizer/events/:eventId/respond
   Body: {
     response: "accept", // or "reject"
     reason: "Optional reason for rejection"
   }
   ```

4. **System Updates**
   - Updates assignment status
   - Increments organizer's currentWorkload if accepted
   - Creates notification for NGO about response

## Frontend Implementation

### 1. Organizer Assigned Events Page
**File:** `src/pages/OrganizerAssignedEvents.jsx`

**Features:**
- Displays only events where organizer is assigned
- Categorized tabs: Pending, Accepted, All, Rejected, Completed
- Statistics cards showing counts
- Accept/Reject buttons for pending assignments
- Optional reason input for rejections
- Shows specific responsibilities and assignment notes
- Displays assignment timeline

**Data Flow:**
```javascript
useEffect → fetchAssignedEvents()
  ↓
GET /api/organizer/assigned-events
  ↓
Display categorized events by status
  ↓
User clicks Accept/Reject
  ↓
POST /api/organizer/events/:eventId/respond
  ↓
Refresh events list
```

### 2. Styling
**File:** `src/styles/organizer-assigned-events.css`

**Key Features:**
- Responsive grid layout
- Color-coded status badges
- Card-based event display
- Smooth transitions and hover effects
- Mobile-friendly design

### 3. NGO Dashboard Integration (To Be Implemented)

The NGO Dashboard should include:

1. **Create Event Modal with Assignment Options:**
   - Auto-suggest organizers (shows top matches)
   - Manual selection from all organizers
   - Split event (assign different portions)

2. **Organizer Selection UI:**
   ```jsx
   // Show suggested organizers with scores
   {suggestions.map(org => (
     <div className="organizer-suggestion">
       <input type="checkbox" />
       <div>
         <h4>{org.name}</h4>
         <div className="match-score">
           Match: {org.matchScore}%
         </div>
         <div className="match-reasons">
           {org.matchReasons.map(reason => (
             <span className="reason-badge">{reason}</span>
           ))}
         </div>
       </div>
     </div>
   ))}
   ```

3. **Assignment Details Form:**
   ```jsx
   // For each selected organizer
   <div className="assignment-details">
     <input 
       type="number" 
       placeholder="Assigned volunteers"
       value={assignedVolunteers}
     />
     <input 
       type="text" 
       placeholder="Specific location"
       value={assignedLocation}
     />
     <textarea 
       placeholder="Responsibilities (one per line)"
       value={responsibilities}
     />
     <textarea 
       placeholder="Additional notes"
       value={notes}
     />
   </div>
   ```

## Usage Examples

### For NGOs

1. **Create Event and Get Suggestions:**
   ```javascript
   // Step 1: Get smart suggestions
   const eventData = {
     expertise: "Healthcare",
     requiredSkills: ["First Aid", "Medical Support"],
     location: "Delhi",
     estimatedVolunteers: 100
   };
   
   const response = await fetch('/api/ngo/suggest-organizers', {
     method: 'POST',
     body: JSON.stringify({ eventData })
   });
   const { suggestions } = await response.json();
   
   // Step 2: Assign top organizer
   await fetch(`/api/ngo/events/${eventId}/assign`, {
     method: 'POST',
     body: JSON.stringify({
       organizers: [{
         organizerId: suggestions[0]._id,
         assignedVolunteers: 100,
         specificResponsibilities: [
           "Medical team coordination",
           "First aid setup"
         ]
       }],
       assignmentType: "auto",
       visibleToAllOrganizers: false
     })
   });
   ```

2. **Manual Assignment:**
   ```javascript
   // Assign multiple organizers for split event
   await fetch(`/api/ngo/events/${eventId}/assign`, {
     method: 'POST',
     body: JSON.stringify({
       organizers: [
         {
           organizerId: "org1_id",
           assignedVolunteers: 50,
           assignedLocation: "Campus A",
           specificResponsibilities: ["North wing setup"]
         },
         {
           organizerId: "org2_id",
           assignedVolunteers: 50,
           assignedLocation: "Campus B",
           specificResponsibilities: ["South wing setup"]
         }
       ],
       assignmentType: "multiple"
     })
   });
   ```

### For Organizers

1. **View Assigned Events:**
   - Navigate to Organizer Dashboard → Assigned Events
   - See all pending assignments
   - View assignment details, responsibilities, notes

2. **Accept Assignment:**
   - Click "Accept Assignment" button
   - System updates status to "accepted"
   - Increments organizer's workload
   - NGO receives notification

3. **Reject Assignment:**
   - Click "Reject" button
   - Optionally provide reason
   - System updates status to "rejected"
   - NGO receives notification with reason

## Database Indexes (Recommended)

Add these indexes for better performance:

```javascript
// User model
userSchema.index({ role: 1, currentWorkload: 1, capacity: 1 });
userSchema.index({ expertise: 1, operatingAreas: 1 });

// Event model
eventSchema.index({ 'assignedOrganizers.organizerId': 1 });
eventSchema.index({ 'assignedOrganizers.status': 1 });
eventSchema.index({ createdBy: 1, visibleToAllOrganizers: 1 });
```

## Security Considerations

1. **Authorization Checks:**
   - Only NGOs can assign organizers
   - Only assigned organizers can respond
   - Only event creator can modify assignments

2. **Validation:**
   - Validate organizer IDs exist and have correct role
   - Validate event exists and user has permission
   - Validate assignment status transitions

3. **Rate Limiting:**
   - Consider rate limiting on assignment endpoints
   - Prevent spam responses

## Testing Checklist

- [ ] NGO can create event and assign organizers
- [ ] Assigned organizers receive notifications
- [ ] Only assigned organizers see the event
- [ ] Organizers can accept assignments
- [ ] Organizers can reject assignments with reasons
- [ ] NGO receives response notifications
- [ ] Workload increments on acceptance
- [ ] Smart suggestions return relevant organizers
- [ ] Scoring algorithm works correctly
- [ ] Multiple organizers can be assigned to one event
- [ ] Status transitions work correctly
- [ ] Filters and tabs work properly
- [ ] Responsive design on mobile devices

## Future Enhancements

1. **Analytics:**
   - Track acceptance/rejection rates per organizer
   - Monitor assignment response times
   - Measure organizer performance

2. **Advanced Matching:**
   - Machine learning for better suggestions
   - Consider past event success rates
   - Factor in volunteer feedback

3. **Communication:**
   - In-app chat between NGO and organizers
   - Group chat for multi-organizer events
   - File sharing for event materials

4. **Automation:**
   - Auto-accept based on organizer preferences
   - Auto-suggest based on past assignments
   - Smart workload balancing

## Support

For issues or questions:
1. Check backend logs for errors
2. Verify token authentication is working
3. Ensure database connections are active
4. Check network requests in browser DevTools

## Conclusion

The targeted assignment system provides:
- ✅ Smart organizer matching based on expertise, skills, location
- ✅ Accept/reject workflow with reasons
- ✅ Visibility control (only assigned organizers see events)
- ✅ Workload management and capacity tracking
- ✅ Notification system for all actions
- ✅ Performance tracking and scoring
- ✅ Clean, intuitive UI for both NGOs and organizers

The system is now ready for integration into the NGO Dashboard UI and testing!
