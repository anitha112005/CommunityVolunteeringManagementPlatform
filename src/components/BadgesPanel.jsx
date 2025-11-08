import { useEffect, useState } from 'react'
import api from '../utils/api'

const BadgesPanel = () => {
  const [badgeProgress, setBadgeProgress] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBadgeProgress()
  }, [])

  const fetchBadgeProgress = async () => {
    try {
      const response = await api.get('/gamification/badges/progress')
      setBadgeProgress(response.progress)
    } catch (error) {
      console.error('Error fetching badge progress:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTierColor = (tier) => {
    const colors = {
      Bronze: 'from-orange-400 to-orange-600',
      Silver: 'from-gray-300 to-gray-500',
      Gold: 'from-yellow-400 to-yellow-600',
      Platinum: 'from-cyan-400 to-cyan-600',
      Diamond: 'from-blue-400 to-blue-600'
    }
    return colors[tier] || 'from-gray-400 to-gray-600'
  }

  const getTierTextColor = (tier) => {
    const colors = {
      Bronze: 'text-orange-700',
      Silver: 'text-gray-700',
      Gold: 'text-yellow-700',
      Platinum: 'text-cyan-700',
      Diamond: 'text-blue-700'
    }
    return colors[tier] || 'text-gray-700'
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">🏆 Badges & Achievements</h2>
        <p className="text-sm text-gray-500">Track your progress and earn rewards</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {badgeProgress.map((badge) => (
          <div
            key={badge.badgeId}
            className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
          >
            {/* Badge Header */}
            <div className="flex items-start gap-3 mb-3">
              <div className="text-4xl">{badge.icon}</div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-gray-800">{badge.name}</h3>
                <p className="text-sm text-gray-600">{badge.description}</p>
              </div>
            </div>

            {/* Earned Badges */}
            {badge.earnedTiers.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-600 mb-2">Earned Tiers:</p>
                <div className="flex flex-wrap gap-2">
                  {badge.earnedTiers.map((earned, idx) => (
                    <div
                      key={idx}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r ${getTierColor(
                        earned.tier
                      )} text-white text-xs font-semibold shadow-sm`}
                    >
                      {badge.icon} {earned.tier}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Tier Progress */}
            {badge.nextTier ? (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <p className="text-xs font-semibold text-gray-600">
                    Next: <span className={getTierTextColor(badge.nextTier.tier)}>{badge.nextTier.tier}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    {badge.nextTier.progress} / {badge.nextTier.requirement}
                  </p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full bg-gradient-to-r ${getTierColor(
                      badge.nextTier.tier
                    )} transition-all duration-500`}
                    style={{ width: `${Math.min(badge.nextTier.percentage, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {badge.nextTier.percentage}% Complete
                </p>
              </div>
            ) : (
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-300 rounded-lg p-3 text-center">
                <p className="text-sm font-semibold text-yellow-800">
                  🎉 All Tiers Unlocked!
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {badgeProgress.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg mb-2">🏆</p>
          <p>Complete events to start earning badges!</p>
        </div>
      )}
    </div>
  )
}

export default BadgesPanel
