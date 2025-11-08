import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from 'recharts'
import api from '../utils/api'

const RatingGraph = ({ volunteerId }) => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chartType, setChartType] = useState('area') // 'line' or 'area'

  useEffect(() => {
    fetchGamificationStats()
  }, [])

  const fetchGamificationStats = async () => {
    try {
      const response = await api.get('/gamification/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching gamification stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!stats || !stats.volunteer) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center py-12">
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
        <h3 style={{ color: '#1f2937', marginBottom: '8px', fontSize: '18px', fontWeight: '600' }}>
          Unable to Load Rating Data
        </h3>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>
          Please try refreshing the page or contact support if the issue persists.
        </p>
      </div>
    )
  }

  // Ensure ratingHistory exists and is an array
  const ratingHistory = stats.ratingHistory || []
  
  // Prepare chart data - reverse to show oldest first (left to right)
  const chartData = ratingHistory.length > 0 
    ? [...ratingHistory].reverse().map((entry, index) => {
        // Ensure all values are numbers and not NaN
        const rating = typeof entry.newRating === 'number' && !isNaN(entry.newRating) 
          ? entry.newRating 
          : (stats.volunteer?.rating || 1000);
        const change = typeof entry.ratingChange === 'number' && !isNaN(entry.ratingChange)
          ? entry.ratingChange
          : 0;
        const prevRating = typeof entry.previousRating === 'number' && !isNaN(entry.previousRating)
          ? entry.previousRating
          : (stats.volunteer?.rating || 1000);
        
        return {
          index: index + 1,
          date: entry.date ? new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Unknown',
          fullDate: entry.date ? new Date(entry.date).toLocaleDateString('en-US', { 
            year: 'numeric',
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }) : 'Unknown Date',
          rating: rating,
          change: change,
          event: entry.event?.title || 'Unknown Event',
          type: entry.eventType || 'Regular Event',
          previousRating: prevRating
        };
      })
    : []

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const rating = data.rating || 0;
      const change = data.change || 0;
      const isPositive = change > 0
      const isNegative = change < 0
      
      return (
        <div className="bg-white border-2 border-gray-300 rounded-xl shadow-2xl p-4" style={{ minWidth: '250px' }}>
          <p className="font-bold text-gray-900 text-base mb-2">{data.fullDate || 'Unknown Date'}</p>
          
          <div className="mb-3">
            <div className="flex items-center justify-between gap-3 mb-1">
              <span className="text-gray-600 text-sm">Rating:</span>
              <span className="text-2xl font-bold text-indigo-600">{rating}</span>
            </div>
            
            <div className="flex items-center justify-between gap-3">
              <span className="text-gray-600 text-sm">Change:</span>
              <span 
                className={`text-lg font-bold flex items-center gap-1 ${
                  isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                {isPositive ? '↑' : isNegative ? '↓' : '='} 
                {isPositive ? '+' : ''}{change}
              </span>
            </div>
            
            {data.previousRating && (
              <div className="text-xs text-gray-500 mt-1">
                Previous: {data.previousRating || 0}
              </div>
            )}
          </div>
          
          <div className="border-t pt-2 mt-2">
            <p className="text-sm font-semibold text-gray-800 mb-1">{data.event || 'Unknown Event'}</p>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                data.type === 'Skilled Event' 
                  ? 'bg-purple-100 text-purple-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {data.type === 'Skilled Event' ? '🎯 Skilled Event' : '🎉 Regular Event'}
              </span>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  // Calculate rating change
  const latestChange = ratingHistory.length > 0 
    ? ratingHistory[0].ratingChange 
    : 0
  
  // Calculate statistics
  const allChanges = ratingHistory.map(h => h.ratingChange || 0).filter(c => !isNaN(c))
  const totalGain = allChanges.filter(c => c > 0).reduce((a, b) => a + b, 0) || 0
  const totalLoss = Math.abs(allChanges.filter(c => c < 0).reduce((a, b) => a + b, 0)) || 0
  const averageChange = allChanges.length > 0 
    ? Math.round(allChanges.reduce((a, b) => a + b, 0) / allChanges.length) 
    : 0
  const maxRating = chartData.length > 0 
    ? Math.max(...chartData.map(d => d.rating || 0).filter(r => !isNaN(r)), stats.volunteer.rating || 1000)
    : stats.volunteer.rating || 1000
  const minRating = chartData.length > 0
    ? Math.min(...chartData.map(d => d.rating || 0).filter(r => !isNaN(r)), stats.volunteer.rating || 1000)
    : stats.volunteer.rating || 1000
  const ratingGrowth = ratingHistory.length > 0 && ratingHistory[ratingHistory.length - 1].previousRating
    ? (stats.volunteer.rating || 1000) - (ratingHistory[ratingHistory.length - 1].previousRating || 1000)
    : 0

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header Stats */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              📊 Volunteer Rating Graph
            </h2>
            <p className="text-sm text-gray-500 mt-1">Track your rating progression over time</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Chart Type Toggle */}
            <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setChartType('area')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  chartType === 'area' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Area
              </button>
              <button
                onClick={() => setChartType('line')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  chartType === 'line' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Line
              </button>
            </div>
            
            {/* Current Rating Display */}
            <div className="text-right bg-gradient-to-br from-indigo-50 to-purple-50 px-4 py-3 rounded-lg border-2 border-indigo-200">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-indigo-600">
                  {stats.volunteer.rating || 1000}
                </span>
                <span
                  className={`text-lg font-semibold ${
                    latestChange > 0 ? 'text-green-600' : latestChange < 0 ? 'text-red-600' : 'text-gray-500'
                  }`}
                >
                  {latestChange > 0 ? '↑' : latestChange < 0 ? '↓' : '='} 
                  ({latestChange > 0 ? '+' : ''}{latestChange || 0})
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Rank: <span className="font-semibold text-indigo-600">#{stats.globalRank || '--'}</span>
                <span className="text-gray-400"> / {stats.totalVolunteers || 0}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 text-center border border-blue-200">
            <p className="text-2xl font-bold text-blue-700">{stats.volunteer.totalEvents || 0}</p>
            <p className="text-xs text-blue-600 font-medium">Events</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 text-center border border-purple-200">
            <p className="text-2xl font-bold text-purple-700">{stats.volunteer.skilledEvents || 0}</p>
            <p className="text-xs text-purple-600 font-medium">Skilled</p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-3 text-center border border-orange-200">
            <p className="text-2xl font-bold text-orange-700">{stats.volunteer.totalHours || 0}h</p>
            <p className="text-xs text-orange-600 font-medium">Hours</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 text-center border border-green-200">
            <p className="text-2xl font-bold text-green-700">+{totalGain || 0}</p>
            <p className="text-xs text-green-600 font-medium">Total Gain</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 text-center border border-red-200">
            <p className="text-2xl font-bold text-red-700">-{totalLoss || 0}</p>
            <p className="text-xs text-red-600 font-medium">Total Loss</p>
          </div>
          <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-lg p-3 text-center border border-cyan-200">
            <p className="text-2xl font-bold text-cyan-700">{ratingGrowth > 0 ? '+' : ''}{ratingGrowth || 0}</p>
            <p className="text-xs text-cyan-600 font-medium">Net Growth</p>
          </div>
        </div>

        {/* Rating Range Info */}
        <div className="flex items-center justify-between text-sm bg-gray-50 rounded-lg p-3 border border-gray-200">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-gray-600">Peak Rating: </span>
              <span className="font-bold text-green-600">{maxRating || stats.volunteer.rating || 1000}</span>
            </div>
            <div>
              <span className="text-gray-600">Lowest: </span>
              <span className="font-bold text-orange-600">{minRating || stats.volunteer.rating || 1000}</span>
            </div>
            <div>
              <span className="text-gray-600">Avg Change: </span>
              <span className={`font-bold ${averageChange > 0 ? 'text-green-600' : averageChange < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                {averageChange > 0 ? '+' : ''}{averageChange || 0}
              </span>
            </div>
          </div>
          <div className="text-gray-500 text-xs">
            {ratingHistory.length || 0} events tracked
          </div>
        </div>
      </div>

      {/* Rating Graph */}
      <div className="h-96 bg-gradient-to-br from-gray-50 to-white rounded-lg p-4 border border-gray-200">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  style={{ fontSize: '12px', fontWeight: '500' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: '12px', fontWeight: '500' }}
                  domain={[Math.max(minRating - 100, 0), maxRating + 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <ReferenceLine 
                  y={1000} 
                  label="Starting Rating" 
                  stroke="#9ca3af" 
                  strokeDasharray="5 5" 
                />
                <Area
                  type="monotone"
                  dataKey="rating"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fill="url(#colorRating)"
                  dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7, strokeWidth: 2, stroke: '#6366f1', fill: '#fff' }}
                  name="Volunteer Rating"
                />
              </AreaChart>
            ) : (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  style={{ fontSize: '12px', fontWeight: '500' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: '12px', fontWeight: '500' }}
                  domain={[Math.max(minRating - 100, 0), maxRating + 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <ReferenceLine 
                  y={1000} 
                  label="Starting Rating" 
                  stroke="#9ca3af" 
                  strokeDasharray="5 5" 
                />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ fill: '#6366f1', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 2, stroke: '#6366f1', fill: '#fff' }}
                  name="Volunteer Rating"
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-6xl mb-4">📊</p>
              <p className="text-lg font-semibold text-gray-600">No Rating History Yet</p>
              <p className="text-sm text-gray-500 mt-2">Complete your first event to see your rating graph</p>
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-md mx-auto">
                <p className="text-xs text-blue-700">
                  💡 <strong>Tip:</strong> Your rating increases when you attend events and complete them successfully!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default RatingGraph
