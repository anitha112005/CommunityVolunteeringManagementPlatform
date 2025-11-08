import { useEffect, useState } from 'react'
import api from '../utils/api'

const Leaderboard = ({ limit = 10, showFullPage = false }) => {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUserRank, setCurrentUserRank] = useState(null)

  useEffect(() => {
    fetchLeaderboard()
  }, [limit])

  const fetchLeaderboard = async () => {
    try {
      const response = await api.get(`/gamification/leaderboard?limit=${limit}&offset=0`)
      setLeaderboard(response.leaderboard)
      
      // Get current user's rank from stats
      const statsResponse = await api.get('/gamification/stats')
      setCurrentUserRank(statsResponse.globalRank)
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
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
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white'
    if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white'
    if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white'
    return 'bg-gray-100 text-gray-700'
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">🏆 Leaderboard</h2>
          <p className="text-sm text-gray-500">Top volunteers by rating</p>
        </div>
        {currentUserRank && (
          <div className="text-right">
            <p className="text-sm text-gray-600">Your Rank</p>
            <p className="text-2xl font-bold text-indigo-600">#{currentUserRank}</p>
          </div>
        )}
      </div>

      {/* Leaderboard List */}
      <div className="space-y-3">
        {leaderboard.map((volunteer, index) => {
          const isCurrentUser = currentUserRank === volunteer.rank
          
          return (
            <div
              key={volunteer._id}
              className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                isCurrentUser
                  ? 'bg-indigo-50 border-2 border-indigo-400 shadow-md'
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
            >
              {/* Rank Badge */}
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg ${getRankStyle(
                  volunteer.rank
                )} shadow-sm`}
              >
                {getRankBadge(volunteer.rank)}
              </div>

              {/* Profile Photo */}
              <div className="flex-shrink-0">
                {volunteer.profilePhoto ? (
                  <img
                    src={volunteer.profilePhoto}
                    alt={volunteer.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow">
                    {volunteer.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Volunteer Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate text-base">
                  {volunteer.name}
                  {isCurrentUser && (
                    <span className="ml-2 text-xs bg-indigo-500 text-white px-2 py-1 rounded-full">
                      You
                    </span>
                  )}
                </h3>
                <p className="text-sm text-gray-500">{volunteer.department || 'Volunteer'}</p>
                
                {/* Mobile Stats - Show below name on small screens */}
                <div className="flex md:hidden gap-4 mt-2 text-xs">
                  <div>
                    <span className="font-semibold text-gray-700">
                      {(volunteer.regularEventsCompleted || 0) + (volunteer.skilledEventsCompleted || 0)}
                    </span>
                    <span className="text-gray-500"> Events</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">{volunteer.totalHours || 0}</span>
                    <span className="text-gray-500"> Hours</span>
                  </div>
                  <div>
                    <span className="font-semibold text-purple-600">{volunteer.badges?.length || 0}</span>
                    <span className="text-gray-500"> Badges</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="hidden md:flex items-center gap-6 text-sm">
                <div className="text-center min-w-[60px]">
                  <p className="font-semibold text-gray-700 text-base">
                    {(volunteer.regularEventsCompleted || 0) + (volunteer.skilledEventsCompleted || 0)}
                  </p>
                  <p className="text-xs text-gray-500">Events</p>
                </div>
                <div className="text-center min-w-[60px]">
                  <p className="font-semibold text-gray-700 text-base">{volunteer.totalHours || 0}</p>
                  <p className="text-xs text-gray-500">Hours</p>
                </div>
                <div className="text-center min-w-[60px]">
                  <p className="font-semibold text-purple-600 text-base">{volunteer.badges?.length || 0}</p>
                  <p className="text-xs text-gray-500">Badges</p>
                </div>
              </div>

              {/* Rating */}
              <div className="text-right min-w-[80px]">
                <p className="text-2xl font-bold text-indigo-600">{volunteer.volunteerRating || 1000}</p>
                <p className="text-xs text-gray-500">Rating</p>
              </div>
            </div>
          )
        })}
      </div>

      {leaderboard.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg mb-2">🏆</p>
          <p>No volunteers ranked yet</p>
        </div>
      )}

      {showFullPage && (
        <div className="mt-6 text-center">
          <button className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">
            View Full Leaderboard →
          </button>
        </div>
      )}
    </div>
  )
}

export default Leaderboard
