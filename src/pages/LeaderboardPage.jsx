import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import '../styles/dashboard.css'

const LeaderboardPage = () => {
  const { user } = useAuth()
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUserRank, setCurrentUserRank] = useState(null)
  const [currentUserStats, setCurrentUserStats] = useState(null)
  const [filter, setFilter] = useState('all') // all, department, year
  const [limit, setLimit] = useState(100)

  useEffect(() => {
    fetchLeaderboard()
  }, [limit])

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/gamification/leaderboard?limit=${limit}&offset=0`)
      setLeaderboard(response.leaderboard || [])
      
      // Get current user's rank from stats (only for volunteers)
      if (user?.role === 'Volunteer') {
        try {
          const statsResponse = await api.get('/gamification/stats')
          setCurrentUserRank(statsResponse.globalRank)
          setCurrentUserStats(statsResponse.volunteer)
        } catch (error) {
          console.log('Could not fetch user stats')
        }
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      setLeaderboard([])
    } finally {
      setLoading(false)
    }
  }

  const getRankBadge = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  const getRankStyle = (rank) => {
    if (rank === 1) return {
      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
      color: 'white',
      boxShadow: '0 4px 12px rgba(255, 215, 0, 0.4)'
    }
    if (rank === 2) return {
      background: 'linear-gradient(135deg, #C0C0C0 0%, #808080 100%)',
      color: 'white',
      boxShadow: '0 4px 12px rgba(192, 192, 192, 0.4)'
    }
    if (rank === 3) return {
      background: 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)',
      color: 'white',
      boxShadow: '0 4px 12px rgba(205, 127, 50, 0.4)'
    }
    return {
      background: '#f3f4f6',
      color: '#374151'
    }
  }

  const filteredLeaderboard = leaderboard.filter(volunteer => {
    if (filter === 'all') return true
    if (filter === 'department' && user?.department) {
      return volunteer.department === user.department
    }
    if (filter === 'year' && user?.currentYear) {
      return volunteer.currentYear === user.currentYear
    }
    return true
  })

  if (loading) {
    return (
      <div className="dashboard">
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
          <p style={{ color: '#666' }}>Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header" style={{ marginBottom: '32px' }}>
        <div>
          <h1 className="dashboard-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '36px' }}>🏆</span>
            Community Leaderboard
          </h1>
          <p className="dashboard-subtitle">
            Top volunteers ranked by contribution, dedication, and impact
          </p>
        </div>
      </div>

      {/* Current User Stats (for volunteers only) */}
      {user?.role === 'Volunteer' && currentUserStats && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '32px',
          color: 'white',
          boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', opacity: 0.9 }}>
                Your Performance
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ fontSize: '32px', fontWeight: '700', marginBottom: '4px' }}>
                    #{currentUserRank}
                  </p>
                  <p style={{ fontSize: '13px', opacity: 0.9 }}>Global Rank</p>
                </div>
                <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.3)' }}></div>
                <div>
                  <p style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
                    {currentUserStats.rating}
                  </p>
                  <p style={{ fontSize: '13px', opacity: 0.9 }}>Rating Points</p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
                  {currentUserStats.totalEvents || 0}
                </p>
                <p style={{ fontSize: '12px', opacity: 0.9 }}>Events</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
                  {currentUserStats.totalHours || 0}
                </p>
                <p style={{ fontSize: '12px', opacity: 0.9 }}>Hours</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
                  {currentUserStats.badges?.length || 0}
                </p>
                <p style={{ fontSize: '12px', opacity: 0.9 }}>Badges</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: filter === 'all' ? '#16a085' : '#f3f4f6',
              color: filter === 'all' ? 'white' : '#374151',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            🌍 All Volunteers
          </button>
          {user?.department && (
            <button
              onClick={() => setFilter('department')}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: filter === 'department' ? '#16a085' : '#f3f4f6',
                color: filter === 'department' ? 'white' : '#374151',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              🏫 My Department
            </button>
          )}
          {user?.currentYear && (
            <button
              onClick={() => setFilter('year')}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: filter === 'year' ? '#16a085' : '#f3f4f6',
                color: filter === 'year' ? 'white' : '#374151',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              📚 My Year
            </button>
          )}
        </div>

        <select
          value={limit}
          onChange={(e) => setLimit(parseInt(e.target.value))}
          style={{
            padding: '10px 16px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            background: 'white'
          }}
        >
          <option value={50}>Top 50</option>
          <option value={100}>Top 100</option>
          <option value={200}>Top 200</option>
          <option value={500}>Top 500</option>
        </select>
      </div>

      {/* Leaderboard */}
      <div className="dashboard-section">
        {/* Table Header */}
        <div style={{ 
          display: 'flex', 
          padding: '16px 24px', 
          background: '#f9fafb', 
          borderRadius: '12px 12px 0 0',
          fontWeight: '700',
          fontSize: '13px',
          color: '#6b7280',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          borderBottom: '2px solid #e5e7eb'
        }}>
          <div style={{ width: '80px' }}>RANK</div>
          <div style={{ flex: 1, minWidth: '200px' }}>VOLUNTEER</div>
          <div style={{ width: '100px', textAlign: 'center' }}>EVENTS</div>
          <div style={{ width: '100px', textAlign: 'center' }}>HOURS</div>
          <div style={{ width: '100px', textAlign: 'center' }}>BADGES</div>
          <div style={{ width: '120px', textAlign: 'center' }}>RATING</div>
        </div>

        {/* Table Body */}
        <div style={{ background: 'white', borderRadius: '0 0 12px 12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          {filteredLeaderboard.map((volunteer, index) => {
            const isCurrentUser = user?.role === 'Volunteer' && currentUserRank === volunteer.rank
            
            return (
              <div
                key={volunteer._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '20px 24px',
                  borderBottom: index < filteredLeaderboard.length - 1 ? '1px solid #f3f4f6' : 'none',
                  background: isCurrentUser ? '#eff6ff' : 'transparent',
                  borderLeft: isCurrentUser ? '4px solid #3b82f6' : '4px solid transparent',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!isCurrentUser) {
                    e.currentTarget.style.background = '#f9fafb'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isCurrentUser) {
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {/* Rank */}
                <div style={{ width: '80px' }}>
                  <div
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: volunteer.rank <= 3 ? '22px' : '16px',
                      fontWeight: '700',
                      ...getRankStyle(volunteer.rank)
                    }}
                  >
                    {getRankBadge(volunteer.rank)}
                  </div>
                </div>

                {/* Profile */}
                <div style={{ flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {volunteer.profilePhoto ? (
                    <img
                      src={volunteer.profilePhoto}
                      alt={volunteer.name}
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid white',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        flexShrink: 0
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '24px',
                        fontWeight: '700',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        flexShrink: 0
                      }}
                    >
                      {volunteer.name?.charAt(0).toUpperCase() || 'V'}
                    </div>
                  )}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ 
                      fontSize: '16px', 
                      fontWeight: '700', 
                      color: '#1f2937',
                      marginBottom: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {volunteer.name || 'Unknown'}
                      </span>
                      {isCurrentUser && (
                        <span style={{
                          padding: '3px 10px',
                          fontSize: '11px',
                          fontWeight: '600',
                          background: '#3b82f6',
                          color: 'white',
                          borderRadius: '12px',
                          flexShrink: 0
                        }}>
                          You
                        </span>
                      )}
                    </h3>
                    <p style={{ 
                      fontSize: '13px', 
                      color: '#6b7280',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {volunteer.department || 'Volunteer'}
                    </p>
                  </div>
                </div>

                {/* Events */}
                <div style={{ width: '100px', textAlign: 'center' }}>
                  <p style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', marginBottom: '2px' }}>
                    {(volunteer.regularEventsCompleted || 0) + (volunteer.skilledEventsCompleted || 0)}
                  </p>
                  <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Events
                  </p>
                </div>

                {/* Hours */}
                <div style={{ width: '100px', textAlign: 'center' }}>
                  <p style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', marginBottom: '2px' }}>
                    {volunteer.totalHours || 0}
                  </p>
                  <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Hours
                  </p>
                </div>

                {/* Badges */}
                <div style={{ width: '100px', textAlign: 'center' }}>
                  <p style={{ fontSize: '20px', fontWeight: '700', color: '#9333ea', marginBottom: '2px' }}>
                    {volunteer.badges?.length || 0}
                  </p>
                  <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Badges
                  </p>
                </div>

                {/* Rating */}
                <div style={{ width: '120px', textAlign: 'center' }}>
                  <p style={{ 
                    fontSize: '32px', 
                    fontWeight: '800', 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    marginBottom: '2px',
                    lineHeight: 1
                  }}>
                    {volunteer.volunteerRating || 1000}
                  </p>
                  <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Rating
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {filteredLeaderboard.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'white',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏆</div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
              No Volunteers Found
            </h3>
            <p style={{ color: '#6b7280', fontSize: '14px' }}>
              {filter === 'all' 
                ? 'Be the first to start volunteering!' 
                : 'No volunteers found with the selected filter'}
            </p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div style={{
        marginTop: '32px',
        padding: '20px',
        background: '#f9fafb',
        borderRadius: '12px',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
          🎯 Rankings are based on volunteer rating points earned through event participation
        </p>
        <p style={{ fontSize: '13px', color: '#9ca3af' }}>
          Complete more events and earn badges to climb the leaderboard!
        </p>
      </div>
    </div>
  )
}

export default LeaderboardPage
