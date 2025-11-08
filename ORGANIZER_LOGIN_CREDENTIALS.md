# Organizer Login Credentials

All 25 organizers now use **USERNAME and PASSWORD** to login (NO EMAIL required).

## 🔐 Login Instructions

1. Go to the Login page
2. Enter **Username** (not email)
3. Enter **Password**: `password123` (same for all)
4. Click LOGIN

---

## 📋 Complete List of Organizer Accounts

### Event Management (2)
1. **EventPro Logistics**
   - Username: `eventpro_logistics`
   - Password: `password123`
   - Type: Event Planning & Logistics
   - Areas: Mumbai, Pune, Nashik

2. **Campus Registration Services**
   - Username: `campus_registration`
   - Password: `password123`
   - Type: Registration Desk Management
   - Areas: Delhi, Noida, Gurgaon

---

### Community Service (3)
3. **Food For All**
   - Username: `food_for_all`
   - Password: `password123`
   - Type: Food Distribution
   - Areas: Bangalore, Mysore, Hubli

4. **SafeHaven Network**
   - Username: `safehaven_network`
   - Password: `password123`
   - Type: Shelter Management
   - Areas: Chennai, Coimbatore, Madurai

5. **ElderCare Connect**
   - Username: `eldercare_connect`
   - Password: `password123`
   - Type: Elderly Care Services
   - Areas: Hyderabad, Secunderabad, Warangal

---

### Environmental (3)
6. **Coastal Guardians**
   - Username: `coastal_guardians`
   - Password: `password123`
   - Type: Beach/River Cleanup
   - Areas: Goa, Mumbai, Mangalore

7. **Green Earth Initiative**
   - Username: `green_earth`
   - Password: `password123`
   - Type: Tree Plantation
   - Areas: Pune, Kolhapur, Satara

8. **EcoAware Campaigns**
   - Username: `ecoaware_campaigns`
   - Password: `password123`
   - Type: Eco-Awareness Campaigns
   - Areas: Ahmedabad, Surat, Vadodara

---

### Education (3)
9. **Study Buddy**
   - Username: `study_buddy`
   - Password: `password123`
   - Type: After-School Tutoring
   - Areas: Jaipur, Jodhpur, Udaipur

10. **Literacy First**
    - Username: `literacy_first`
    - Password: `password123`
    - Type: Adult Literacy Programs
    - Areas: Lucknow, Kanpur, Varanasi

11. **Digital Skills Academy**
    - Username: `digital_skills`
    - Password: `password123`
    - Type: Digital Literacy Camps
    - Areas: Kolkata, Durgapur, Siliguri

---

### Healthcare (3)
12. **MediCare Camps**
    - Username: `medicare_camps`
    - Password: `password123`
    - Type: Medical Health Camps
    - Areas: Indore, Bhopal, Jabalpur

13. **LifeSaver Initiative**
    - Username: `lifesaver_initiative`
    - Password: `password123`
    - Type: Blood Donation Drives
    - Areas: Chandigarh, Panchkula, Mohali

14. **Health Awareness Network**
    - Username: `health_awareness`
    - Password: `password123`
    - Type: Health Awareness Programs
    - Areas: Patna, Gaya, Bhagalpur

---

### Disaster Relief (2)
15. **Rapid Response Unit**
    - Username: `rapid_response`
    - Password: `password123`
    - Type: Emergency Response
    - Areas: Ranchi, Jamshedpur, Dhanbad

16. **Relief Network**
    - Username: `relief_network`
    - Password: `password123`
    - Type: Relief Distribution
    - Areas: Raipur, Bilaspur, Durg

---

### Technical (2)
17. **TechSupport Pro**
    - Username: `techsupport_pro`
    - Password: `password123`
    - Type: Event Tech Support
    - Areas: Kochi, Thiruvananthapuram, Kozhikode

18. **Digital Platform Solutions**
    - Username: `digital_platform`
    - Password: `password123`
    - Type: Digital Platform Management
    - Areas: Visakhapatnam, Vijayawada, Guntur

---

### Creative (2)
19. **Visual Storytellers**
    - Username: `visual_storytellers`
    - Password: `password123`
    - Type: Photography & Videography
    - Areas: Nagpur, Aurangabad, Nashik

20. **Social Buzz**
    - Username: `social_buzz`
    - Password: `password123`
    - Type: Social Media Management
    - Areas: Surat, Rajkot, Bhavnagar

---

### Specialized (3)
21. **Legal Aid Society**
    - Username: `legal_aid`
    - Password: `password123`
    - Type: Legal Aid Camps
    - Areas: Dehradun, Haridwar, Roorkee

22. **Career Guidance Council**
    - Username: `career_guidance`
    - Password: `password123`
    - Type: Career Guidance Workshops
    - Areas: Amritsar, Ludhiana, Jalandhar

23. **Animal Rescue Warriors**
    - Username: `animal_rescue`
    - Password: `password123`
    - Type: Animal Rescue & Care
    - Areas: Guwahati, Shillong, Imphal

---

### Youth Engagement (2)
24. **Campus Connect**
    - Username: `campus_connect`
    - Password: `password123`
    - Type: College Club Coordination
    - Areas: Bhubaneswar, Cuttack, Puri

25. **Sports Event Masters**
    - Username: `sports_masters`
    - Password: `password123`
    - Type: Sports Event Management
    - Areas: Agartala, Aizawl, Itanagar

---

## 🎯 Quick Test Logins

**Example 1 - Education Organizer:**
- Username: `digital_skills`
- Password: `password123`

**Example 2 - Healthcare Organizer:**
- Username: `medicare_camps`
- Password: `password123`

**Example 3 - Environmental Organizer:**
- Username: `coastal_guardians`
- Password: `password123`

---

## ✅ Changes Made

1. ✅ Updated User model to support `username` field
2. ✅ Modified login controller to accept username OR email
3. ✅ Updated all 25 organizers with username-based login
4. ✅ Removed email requirement for organizers
5. ✅ Updated frontend login form to accept "Email or Username"
6. ✅ Updated API utility to detect and send username or email

---

## 📝 Notes

- **Volunteers and NGOs** can still use email to login
- **Organizers** now use username (no email required)
- All passwords are `password123` for testing
- Usernames are unique and cannot be changed without database update
