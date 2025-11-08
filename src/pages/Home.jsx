import React, { useState, useEffect, useRef } from 'react'
import EventCard from '../components/EventCard'
import api from '../utils/api'

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const eventsRef = useRef(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const data = await api.listEvents();
      // API returns { events: [...] }, so extract the events array
      const allEvents = data.events || [];
      
      // Filter out events that have already ended (extra safety)
      const currentDate = new Date();
      const upcomingEvents = allEvents.filter(event => {
        const eventEndDate = new Date(event.dateEnd);
        return eventEndDate > currentDate;
      });
      
      setEvents(upcomingEvents);
    } catch (err) {
      setError('Failed to load events');
      console.error('Error fetching events:', err);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const scrollToEvents = () => {
    eventsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section>
      <div className="hero container">
        <div>
          <h1>Find community events near you</h1>
          <p className="lead">
            Discover drives, health camps, clean-ups and more. Register,
            check-in with QR, and earn verified certificates.
          </p>
        </div>
        <div className="hero-cta">
          <button className="btn primary" onClick={scrollToEvents}>
            Browse events
          </button>
        </div>
      </div>

      <div className="container section" id="events" ref={eventsRef}>
        <h2>Upcoming events</h2>
        
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <p>Loading events...</p>
          </div>
        )}

        {error && (
          <div style={{ 
            padding: '20px', 
            backgroundColor: '#ffebee', 
            borderRadius: '8px', 
            color: '#c62828',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '60px 20px', 
            backgroundColor: '#f5f5f5',
            borderRadius: '12px',
            color: '#666'
          }}>
            <h3 style={{ marginBottom: '10px' }}>No events yet</h3>
            <p>Check back soon for upcoming volunteer opportunities!</p>
          </div>
        )}

        {!loading && events.length > 0 && (
          <div className="grid">
            {events.map((e) => (
              <EventCard key={e._id} event={e} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
