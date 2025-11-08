import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

// Comprehensive organizer profiles with specialized types
const organizers = [
  // EVENT MANAGEMENT ORGANIZERS
  {
    name: "EventPro Logistics Team",
    username: "eventpro_logistics",
    organizationName: "EventPro Logistics",
    primaryOrganizerType: "event_management",
    organizerSubtypes: [
      {
        name: "Event Planning & Logistics",
        category: "Event Planning & Logistics",
        experienceLevel: "expert",
        yearsExperience: 5
      }
    ],
    organizerSkills: [
      "project_management",
      "timeline_planning",
      "vendor_coordination",
      "venue_management",
      "resource_allocation"
    ],
    operatingAreas: ["Mumbai", "Pune", "Nashik"],
    performance: 95,
    capacity: 8,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Campus Registration Desk",
    username: "campus_registration",
    organizationName: "Campus Registration Services",
    primaryOrganizerType: "event_management",
    organizerSubtypes: [
      {
        name: "Registration Desk Management",
        category: "Registration Desk Management",
        experienceLevel: "intermediate",
        yearsExperience: 3
      }
    ],
    organizerSkills: [
      "data_management",
      "customer_service",
      "organization",
      "attendance_tracking",
      "query_handling"
    ],
    operatingAreas: ["Delhi", "Noida", "Gurgaon"],
    performance: 88,
    capacity: 6,
    currentWorkload: 1,
    availability: "high"
  },

  // COMMUNITY SERVICE ORGANIZERS
  {
    name: "Food For All Foundation",
    username: "food_for_all",
    organizationName: "Food For All",
    primaryOrganizerType: "community_service",
    organizerSubtypes: [
      {
        name: "Food Distribution",
        category: "Food Distribution",
        experienceLevel: "expert",
        yearsExperience: 7
      }
    ],
    organizerSkills: [
      "inventory_management",
      "crowd_management",
      "hygiene_protocols",
      "logistics",
      "beneficiary_registration"
    ],
    operatingAreas: ["Bangalore", "Mysore", "Hubli"],
    performance: 92,
    capacity: 10,
    currentWorkload: 3,
    availability: "medium"
  },
  {
    name: "SafeHaven Shelter Network",
    username: "safehaven_network",
    organizationName: "SafeHaven Network",
    primaryOrganizerType: "community_service",
    organizerSubtypes: [
      {
        name: "Shelter Management",
        category: "Shelter Management",
        experienceLevel: "expert",
        yearsExperience: 6
      }
    ],
    organizerSkills: [
      "crisis_management",
      "resource_coordination",
      "empathy",
      "shelter_setup",
      "needs_assessment"
    ],
    operatingAreas: ["Chennai", "Coimbatore", "Madurai"],
    performance: 90,
    capacity: 7,
    currentWorkload: 2,
    availability: "medium"
  },
  {
    name: "ElderCare Connect",
    username: "eldercare_connect",
    organizationName: "ElderCare Connect",
    primaryOrganizerType: "community_service",
    organizerSubtypes: [
      {
        name: "Elderly Care Services",
        category: "Elderly Care Services",
        experienceLevel: "intermediate",
        yearsExperience: 4
      }
    ],
    organizerSkills: [
      "elderly_care",
      "patience",
      "medical_awareness",
      "home_visits",
      "companionship"
    ],
    operatingAreas: ["Hyderabad", "Secunderabad", "Warangal"],
    performance: 87,
    capacity: 5,
    currentWorkload: 1,
    availability: "high"
  },

  // ENVIRONMENTAL ORGANIZERS
  {
    name: "Coastal Guardians",
    username: "coastal_guardians",
    organizationName: "Coastal Guardians",
    primaryOrganizerType: "environmental",
    organizerSubtypes: [
      {
        name: "Beach/River Cleanup",
        category: "Beach/River Cleanup",
        experienceLevel: "expert",
        yearsExperience: 8
      }
    ],
    organizerSkills: [
      "waste_management",
      "safety_protocols",
      "team_leadership",
      "waste_segregation",
      "recycling_coordination"
    ],
    operatingAreas: ["Goa", "Mumbai", "Mangalore"],
    performance: 93,
    capacity: 12,
    currentWorkload: 4,
    availability: "medium"
  },
  {
    name: "Green Earth Planters",
    username: "green_earth",
    organizationName: "Green Earth Initiative",
    primaryOrganizerType: "environmental",
    organizerSubtypes: [
      {
        name: "Tree Plantation",
        category: "Tree Plantation",
        experienceLevel: "expert",
        yearsExperience: 6
      }
    ],
    organizerSkills: [
      "botany_basics",
      "land_preparation",
      "sustainability",
      "sapling_procurement",
      "aftercare_planning"
    ],
    operatingAreas: ["Pune", "Kolhapur", "Satara"],
    performance: 91,
    capacity: 9,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "EcoAware Campaign Team",
    username: "ecoaware_campaigns",
    organizationName: "EcoAware Campaigns",
    primaryOrganizerType: "environmental",
    organizerSubtypes: [
      {
        name: "Eco-Awareness Campaigns",
        category: "Eco-Awareness Campaigns",
        experienceLevel: "intermediate",
        yearsExperience: 4
      }
    ],
    organizerSkills: [
      "public_speaking",
      "content_creation",
      "community_engagement",
      "workshop_planning",
      "impact_measurement"
    ],
    operatingAreas: ["Ahmedabad", "Surat", "Vadodara"],
    performance: 85,
    capacity: 7,
    currentWorkload: 1,
    availability: "high"
  },

  // EDUCATION ORGANIZERS
  {
    name: "Study Buddy Tutors",
    username: "study_buddy",
    organizationName: "Study Buddy",
    primaryOrganizerType: "education",
    organizerSubtypes: [
      {
        name: "After-School Tutoring",
        category: "After-School Tutoring",
        experienceLevel: "expert",
        yearsExperience: 5
      }
    ],
    organizerSkills: [
      "teaching",
      "curriculum_planning",
      "child_development",
      "student_assessment",
      "progress_tracking"
    ],
    operatingAreas: ["Jaipur", "Jodhpur", "Udaipur"],
    performance: 89,
    capacity: 8,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Literacy First Foundation",
    username: "literacy_first",
    organizationName: "Literacy First",
    primaryOrganizerType: "education",
    organizerSubtypes: [
      {
        name: "Adult Literacy Programs",
        category: "Adult Literacy Programs",
        experienceLevel: "intermediate",
        yearsExperience: 4
      }
    ],
    organizerSkills: [
      "adult_education",
      "patience",
      "communication",
      "assessment",
      "customized_learning"
    ],
    operatingAreas: ["Lucknow", "Kanpur", "Varanasi"],
    performance: 86,
    capacity: 6,
    currentWorkload: 1,
    availability: "medium"
  },
  {
    name: "Digital Skills Academy",
    username: "digital_skills",
    organizationName: "Digital Skills Academy",
    primaryOrganizerType: "education",
    organizerSubtypes: [
      {
        name: "Digital Literacy Camps",
        category: "Digital Literacy Camps",
        experienceLevel: "expert",
        yearsExperience: 5
      }
    ],
    organizerSkills: [
      "computer_basics",
      "teaching",
      "technical_support",
      "internet_safety",
      "skill_assessment"
    ],
    operatingAreas: ["Kolkata", "Durgapur", "Siliguri"],
    performance: 90,
    capacity: 10,
    currentWorkload: 3,
    availability: "high"
  },

  // HEALTHCARE ORGANIZERS
  {
    name: "MediCare Camp Organizers",
    username: "medicare_camps",
    organizationName: "MediCare Camps",
    primaryOrganizerType: "healthcare",
    organizerSubtypes: [
      {
        name: "Medical Health Camps",
        category: "Medical Health Camps",
        experienceLevel: "expert",
        yearsExperience: 8
      }
    ],
    organizerSkills: [
      "medical_knowledge",
      "patient_management",
      "sanitation",
      "medical_team_coordination",
      "follow_up_planning"
    ],
    operatingAreas: ["Indore", "Bhopal", "Jabalpur"],
    performance: 94,
    capacity: 9,
    currentWorkload: 3,
    availability: "medium"
  },
  {
    name: "LifeSaver Blood Drive",
    username: "lifesaver_initiative",
    organizationName: "LifeSaver Initiative",
    primaryOrganizerType: "healthcare",
    organizerSubtypes: [
      {
        name: "Blood Donation Drives",
        category: "Blood Donation Drives",
        experienceLevel: "expert",
        yearsExperience: 6
      }
    ],
    organizerSkills: [
      "medical_screening",
      "donor_management",
      "safety_protocols",
      "donor_recruitment",
      "blood_bank_coordination"
    ],
    operatingAreas: ["Chandigarh", "Panchkula", "Mohali"],
    performance: 92,
    capacity: 8,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Health Awareness Network",
    username: "health_awareness",
    organizationName: "Health Awareness Network",
    primaryOrganizerType: "healthcare",
    organizerSubtypes: [
      {
        name: "Health Awareness Programs",
        category: "Health Awareness Programs",
        experienceLevel: "intermediate",
        yearsExperience: 4
      }
    ],
    organizerSkills: [
      "health_education",
      "public_speaking",
      "community_outreach",
      "workshop_organization",
      "screening_camps"
    ],
    operatingAreas: ["Patna", "Gaya", "Bhagalpur"],
    performance: 87,
    capacity: 7,
    currentWorkload: 1,
    availability: "high"
  },

  // DISASTER RELIEF ORGANIZERS
  {
    name: "Rapid Response Team",
    username: "rapid_response",
    organizationName: "Rapid Response Unit",
    primaryOrganizerType: "disaster_relief",
    organizerSubtypes: [
      {
        name: "Emergency Response",
        category: "Emergency Response",
        experienceLevel: "expert",
        yearsExperience: 10
      }
    ],
    organizerSkills: [
      "crisis_management",
      "first_aid",
      "quick_decision_making",
      "rapid_assessment",
      "resource_mobilization"
    ],
    operatingAreas: ["Ranchi", "Jamshedpur", "Dhanbad"],
    performance: 96,
    capacity: 8,
    currentWorkload: 1,
    availability: "high"
  },
  {
    name: "Relief Distribution Network",
    username: "relief_network",
    organizationName: "Relief Network",
    primaryOrganizerType: "disaster_relief",
    organizerSubtypes: [
      {
        name: "Relief Distribution",
        category: "Relief Distribution",
        experienceLevel: "expert",
        yearsExperience: 7
      }
    ],
    organizerSkills: [
      "logistics",
      "inventory_management",
      "crowd_control",
      "distribution_setup",
      "supply_chain"
    ],
    operatingAreas: ["Raipur", "Bilaspur", "Durg"],
    performance: 91,
    capacity: 10,
    currentWorkload: 2,
    availability: "medium"
  },

  // TECHNICAL ORGANIZERS
  {
    name: "TechSupport Events",
    username: "techsupport_pro",
    organizationName: "TechSupport Pro",
    primaryOrganizerType: "technical",
    organizerSubtypes: [
      {
        name: "Event Tech Support",
        category: "Event Tech Support",
        experienceLevel: "expert",
        yearsExperience: 6
      }
    ],
    organizerSkills: [
      "technical_troubleshooting",
      "equipment_handling",
      "problem_solving",
      "av_setup",
      "live_streaming"
    ],
    operatingAreas: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
    performance: 93,
    capacity: 7,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Digital Platform Managers",
    username: "digital_platform",
    organizationName: "Digital Platform Solutions",
    primaryOrganizerType: "technical",
    organizerSubtypes: [
      {
        name: "Digital Platform Management",
        category: "Digital Platform Management",
        experienceLevel: "expert",
        yearsExperience: 5
      }
    ],
    organizerSkills: [
      "web_management",
      "data_analysis",
      "digital_marketing",
      "online_registration",
      "analytics_reporting"
    ],
    operatingAreas: ["Visakhapatnam", "Vijayawada", "Guntur"],
    performance: 90,
    capacity: 6,
    currentWorkload: 1,
    availability: "high"
  },

  // CREATIVE ORGANIZERS
  {
    name: "Visual Storytellers",
    username: "visual_storytellers",
    organizationName: "Visual Storytellers",
    primaryOrganizerType: "creative",
    organizerSubtypes: [
      {
        name: "Photography & Videography",
        category: "Photography & Videography",
        experienceLevel: "expert",
        yearsExperience: 7
      }
    ],
    organizerSkills: [
      "photography",
      "video_editing",
      "storytelling",
      "event_documentation",
      "content_creation"
    ],
    operatingAreas: ["Nagpur", "Aurangabad", "Nashik"],
    performance: 91,
    capacity: 8,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Social Buzz Team",
    username: "social_buzz",
    organizationName: "Social Buzz",
    primaryOrganizerType: "creative",
    organizerSubtypes: [
      {
        name: "Social Media Management",
        category: "Social Media Management",
        experienceLevel: "intermediate",
        yearsExperience: 4
      }
    ],
    organizerSkills: [
      "content_creation",
      "social_media",
      "marketing",
      "live_updates",
      "engagement_tracking"
    ],
    operatingAreas: ["Surat", "Rajkot", "Bhavnagar"],
    performance: 88,
    capacity: 10,
    currentWorkload: 3,
    availability: "high"
  },

  // SPECIALIZED ORGANIZERS
  {
    name: "Legal Aid Society",
    username: "legal_aid",
    organizationName: "Legal Aid Society",
    primaryOrganizerType: "specialized",
    organizerSubtypes: [
      {
        name: "Legal Aid Camps",
        category: "Legal Aid Camps",
        experienceLevel: "expert",
        yearsExperience: 9
      }
    ],
    organizerSkills: [
      "legal_knowledge",
      "counseling",
      "documentation",
      "legal_consultation",
      "referral_services"
    ],
    operatingAreas: ["Dehradun", "Haridwar", "Roorkee"],
    performance: 92,
    capacity: 5,
    currentWorkload: 1,
    availability: "medium"
  },
  {
    name: "Career Guidance Council",
    username: "career_guidance",
    organizationName: "Career Guidance Council",
    primaryOrganizerType: "specialized",
    organizerSubtypes: [
      {
        name: "Career Guidance Workshops",
        category: "Career Guidance Workshops",
        experienceLevel: "expert",
        yearsExperience: 6
      }
    ],
    organizerSkills: [
      "career_counseling",
      "interview_skills",
      "resume_writing",
      "skill_assessment",
      "job_search_assistance"
    ],
    operatingAreas: ["Amritsar", "Ludhiana", "Jalandhar"],
    performance: 89,
    capacity: 7,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Animal Rescue Warriors",
    username: "animal_rescue",
    organizationName: "Animal Rescue Warriors",
    primaryOrganizerType: "specialized",
    organizerSubtypes: [
      {
        name: "Animal Rescue & Care",
        category: "Animal Rescue & Care",
        experienceLevel: "expert",
        yearsExperience: 8
      }
    ],
    organizerSkills: [
      "animal_handling",
      "veterinary_basics",
      "rescue_operations",
      "shelter_management",
      "adoption_drives"
    ],
    operatingAreas: ["Guwahati", "Shillong", "Imphal"],
    performance: 90,
    capacity: 6,
    currentWorkload: 1,
    availability: "medium"
  },

  // YOUTH ENGAGEMENT ORGANIZERS
  {
    name: "Campus Connect Team",
    username: "campus_connect",
    organizationName: "Campus Connect",
    primaryOrganizerType: "youth_engagement",
    organizerSubtypes: [
      {
        name: "College Club Coordination",
        category: "College Club Coordination",
        experienceLevel: "intermediate",
        yearsExperience: 3
      }
    ],
    organizerSkills: [
      "student_engagement",
      "event_planning",
      "leadership",
      "campus_outreach",
      "youth_mentorship"
    ],
    operatingAreas: ["Bhubaneswar", "Cuttack", "Puri"],
    performance: 86,
    capacity: 8,
    currentWorkload: 2,
    availability: "high"
  },
  {
    name: "Sports Event Masters",
    username: "sports_masters",
    organizationName: "Sports Event Masters",
    primaryOrganizerType: "youth_engagement",
    organizerSubtypes: [
      {
        name: "Sports Event Management",
        category: "Sports Event Management",
        experienceLevel: "expert",
        yearsExperience: 7
      }
    ],
    organizerSkills: [
      "sports_management",
      "team_coordination",
      "safety_protocols",
      "tournament_organization",
      "equipment_management"
    ],
    operatingAreas: ["Agartala", "Aizawl", "Itanagar"],
    performance: 91,
    capacity: 9,
    currentWorkload: 2,
    availability: "high"
  }
];

async function seedOrganizers() {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('🧹 Cleaning existing organizer accounts...');
    await User.deleteMany({ role: 'Organizer' });
    console.log('✅ Existing organizers removed\n');

    console.log('👥 Creating specialized organizer accounts...\n');
    
    const hashedPassword = await bcrypt.hash('password123', 10);

    for (const org of organizers) {
      const organizer = await User.create({
        ...org,
        passwordHash: hashedPassword,
        role: 'Organizer',
        verified: true,
        expertise: org.primaryOrganizerType === 'education' ? 'Education' :
                  org.primaryOrganizerType === 'healthcare' ? 'Healthcare' :
                  org.primaryOrganizerType === 'environmental' ? 'Environment' :
                  org.primaryOrganizerType === 'disaster_relief' ? 'Disaster Relief' :
                  org.primaryOrganizerType === 'community_service' ? 'Community Service' : 'Other'
      });

      console.log(`   ✓ ${org.organizationName}`);
      console.log(`      Type: ${org.primaryOrganizerType}`);
      console.log(`      Specialization: ${org.organizerSubtypes[0].name}`);
      console.log(`      Username: ${org.username}`);
      console.log(`      Areas: ${org.operatingAreas.join(', ')}`);
      console.log(`      Performance: ${org.performance}%`);
      console.log('');
    }

    console.log(`\n✅ Successfully created ${organizers.length} specialized organizer accounts!`);
    console.log('\n📋 Organizer Summary by Type:');
    console.log(`   Event Management: ${organizers.filter(o => o.primaryOrganizerType === 'event_management').length}`);
    console.log(`   Community Service: ${organizers.filter(o => o.primaryOrganizerType === 'community_service').length}`);
    console.log(`   Environmental: ${organizers.filter(o => o.primaryOrganizerType === 'environmental').length}`);
    console.log(`   Education: ${organizers.filter(o => o.primaryOrganizerType === 'education').length}`);
    console.log(`   Healthcare: ${organizers.filter(o => o.primaryOrganizerType === 'healthcare').length}`);
    console.log(`   Disaster Relief: ${organizers.filter(o => o.primaryOrganizerType === 'disaster_relief').length}`);
    console.log(`   Technical: ${organizers.filter(o => o.primaryOrganizerType === 'technical').length}`);
    console.log(`   Creative: ${organizers.filter(o => o.primaryOrganizerType === 'creative').length}`);
    console.log(`   Specialized: ${organizers.filter(o => o.primaryOrganizerType === 'specialized').length}`);
    console.log(`   Youth Engagement: ${organizers.filter(o => o.primaryOrganizerType === 'youth_engagement').length}`);
    console.log('\n🔐 All organizers can login with:');
    console.log('   Username: (see above for each organizer)');
    console.log('   Password: password123\n');

  } catch (error) {
    console.error('❌ Error seeding organizers:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

seedOrganizers();
