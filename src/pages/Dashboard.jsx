import React from 'react'

export default function Dashboard({ events = [], users = [] }) {
  const totalEvents = events.length
  const totalVolunteers = users.length
  const totalHours = events.reduce((acc, e) => acc + (e.hoursReported || 0), 0)
  const totalImpact = events.reduce((acc, e) => acc + (e.impact?.people || 0), 0)

  return (
    <section className="container section">
      <h2>Organizer / Admin Dashboard</h2>

      <div className="stats-grid">
        <div className="stat">
          <h3>{totalEvents}</h3>
          <p>Events</p>
        </div>
        <div className="stat">
          <h3>{totalVolunteers}</h3>
          <p>Registered Volunteers</p>
        </div>
        <div className="stat">
          <h3>{totalHours}</h3>
          <p>Volunteer Hours</p>
        </div>
        <div className="stat">
          <h3>{totalImpact}</h3>
          <p>People Served (reported)</p>
        </div>
      </div>

      <div className="section">
        <h3>Recent events</h3>
        <div className="list">
          {events.map((e) => (
            <div key={e.id} className="list-row">
              <div>
                <strong>{e.title}</strong>
                <div className="muted">{e.date} • {e.location}</div>
              </div>
              <div className="muted">{e.registered}/{e.capacity} registered</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
