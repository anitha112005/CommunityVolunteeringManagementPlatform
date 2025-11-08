// Demo seed data for frontend UI. Replace with real API calls later.
export const demoEvents = [
  {
    id: 'e1',
    title: 'Beach Cleanup — North Shore',
    description: 'Join us to remove litter and restore coastal health.',
    category: 'Clean-up',
    date: '2025-11-15 08:00',
    location: 'North Shore Beach',
    capacity: 50,
    registered: 18,
    hoursReported: 36,
    impact: { people: 18, trees: 0 }
  },
  {
    id: 'e2',
    title: 'Free Health Camp — Riverside',
    description: 'Basic health checkups and awareness sessions for locals.',
    category: 'Health',
    date: '2025-11-20 09:30',
    location: 'Riverside Community Hall',
    capacity: 30,
    registered: 24,
    hoursReported: 48,
    impact: { people: 200, trees: 0 }
  },
  {
    id: 'e3',
    title: 'Tree Planting Drive — Green Park',
    description: 'Plant saplings and learn about aftercare.',
    category: 'Environment',
    date: '2025-12-01 07:00',
    location: 'Green Park',
    capacity: 100,
    registered: 60,
    hoursReported: 120,
    impact: { people: 60, trees: 150 }
  }
]

export const demoUsers = [
  { id: 'u1', name: 'Aisha Khan', role: 'Volunteer', hours: 12, email: 'aisha.khan@cvmp.demo' },
  { id: 'u2', name: 'Rahul Verma', role: 'Volunteer', hours: 8, email: 'rahul.verma@cvmp.demo' },
  { id: 'u3', name: 'Priya Singh', role: 'Organizer', hours: 40, email: 'priya.singh@cvmp.demo' },
  { id: 'u4', name: 'Platform Admin', role: 'Admin', hours: 0, email: 'admin@cvmp.demo' }
]
