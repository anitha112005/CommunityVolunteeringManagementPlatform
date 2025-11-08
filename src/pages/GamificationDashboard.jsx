import { useState } from 'react'
import RatingGraph from '../components/RatingGraph'
import BadgesPanel from '../components/BadgesPanel'
import Leaderboard from '../components/Leaderboard'

const GamificationDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'badges', name: 'Badges', icon: '🏆' },
    { id: 'leaderboard', name: 'Leaderboard', icon: '🥇' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎮 Gamification Hub
          </h1>
          <p className="text-gray-600">
            Track your progress, earn badges, and compete on the leaderboard!
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6 bg-white rounded-lg shadow-sm p-2 flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Rating Graph */}
            <RatingGraph />

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Badges */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800">🏆 Recent Badges</h3>
                  <button
                    onClick={() => setActiveTab('badges')}
                    className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    View All →
                  </button>
                </div>
                <BadgesPanel />
              </div>

              {/* Mini Leaderboard */}
              <div>
                <Leaderboard limit={5} showFullPage={true} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div>
            <BadgesPanel />
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div>
            <Leaderboard limit={100} />
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 border border-indigo-200">
          <h3 className="text-lg font-bold text-indigo-900 mb-3">
            ℹ️ How Ratings Work
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <p className="font-semibold text-indigo-700 mb-1">🎉 Regular Events</p>
              <p className="text-gray-600">
                Earn <span className="font-semibold text-green-600">+15 base rating</span> for completing regular volunteer events.
                Bonus points for longer events!
              </p>
            </div>
            <div>
              <p className="font-semibold text-purple-700 mb-1">🎯 Skilled Events</p>
              <p className="text-gray-600">
                Earn <span className="font-semibold text-purple-600">+22 to +30 rating</span> for skilled events
                requiring expertise. 1.5x-2x multiplier!
              </p>
            </div>
            <div>
              <p className="font-semibold text-orange-700 mb-1">🏅 Badge Tiers</p>
              <p className="text-gray-600">
                Progress through Bronze → Silver → Gold → Platinum → Diamond tiers.
                Each tier grants bonus points!
              </p>
            </div>
            <div>
              <p className="font-semibold text-blue-700 mb-1">📈 Global Rank</p>
              <p className="text-gray-600">
                Compete with {' '}
                <span className="font-semibold text-blue-600">all volunteers</span> globally.
                Climb the leaderboard by completing events!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GamificationDashboard
