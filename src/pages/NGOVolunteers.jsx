import React, { useState, useEffect } from 'react'
import api from '../utils/api'

export default function NGOVolunteers() {
  const [volunteersByYear, setVolunteersByYear] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetchVolunteers()
  }, [])

  async function fetchVolunteers() {
    try {
      setLoading(true)
      const response = await api.get('/ngo/volunteers-by-year')
      setVolunteersByYear(response?.volunteersByYear || {})
      setTotal(response?.total || 0)
    } catch (error) {
      console.error('Error fetching volunteers:', error)
      setVolunteersByYear({})
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  function getFilteredVolunteers() {
    let volunteers = []
    
    if (selectedYear === 'all') {
      Object.values(volunteersByYear).forEach(yearGroup => {
        volunteers = [...volunteers, ...yearGroup]
      })
    } else {
      volunteers = volunteersByYear[selectedYear] || []
    }

    if (searchTerm) {
      volunteers = volunteers.filter(v => 
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.registrationNumber && v.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    return volunteers
  }

  const filteredVolunteers = getFilteredVolunteers()
  const years = Object.keys(volunteersByYear).sort()

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="spinner"></div>
          <p style={{ marginTop: '20px', color: '#6b7280' }}>Loading volunteers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-icon">👥</span>
            Volunteer Directory
          </h1>
          <p className="page-subtitle">
            View all volunteers grouped by academic year
          </p>
        </div>
        <div style={{
          padding: '12px 20px',
          background: '#f0fdf4',
          borderRadius: '8px',
          fontWeight: '600',
          color: '#065f46'
        }}>
          Total: {total} Volunteers
        </div>
      </div>

      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '16px', 
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        {/* Search */}
        <input
          type="text"
          placeholder="Search by name, email, or registration number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            minWidth: '300px',
            padding: '12px 16px',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />

        {/* Year Filter */}
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          style={{
            padding: '12px 16px',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px',
            background: 'white',
            cursor: 'pointer'
          }}
        >
          <option value="all">All Years</option>
          {years.map(year => (
            <option key={year} value={year}>
              Year {year} ({volunteersByYear[year].length})
            </option>
          ))}
        </select>
      </div>

      {/* Statistics Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {years.map(year => (
          <div
            key={year}
            style={{
              padding: '16px',
              background: selectedYear === year.toString() ? '#f0fdf4' : 'white',
              border: `1px solid ${selectedYear === year.toString() ? '#10b981' : '#e5e7eb'}`,
              borderRadius: '12px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => setSelectedYear(year.toString())}
          >
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
              {volunteersByYear[year].length}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>
              Year {year}
            </div>
          </div>
        ))}
      </div>

      {/* Volunteers List */}
      {filteredVolunteers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3 className="empty-state-title">No volunteers found</h3>
          <p className="empty-state-text">
            {searchTerm ? 'Try adjusting your search filters' : 'No volunteers registered yet'}
          </p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px'
        }}>
          {filteredVolunteers.map(volunteer => (
            <div
              key={volunteer._id}
              style={{
                padding: '20px',
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <img
                  src={volunteer.profilePhoto}
                  alt={volunteer.name}
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ 
                    fontSize: '16px', 
                    fontWeight: '700', 
                    margin: '0 0 4px 0',
                    color: '#1f2937'
                  }}>
                    {volunteer.name}
                  </h3>
                  <p style={{ 
                    fontSize: '13px', 
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {volunteer.email}
                  </p>
                </div>
              </div>

              {/* Info */}
              <div style={{ 
                display: 'grid',
                gap: '8px',
                marginBottom: '12px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Registration:</span>
                  <span style={{ fontWeight: '600', color: '#1f2937' }}>
                    {volunteer.registrationNumber || 'N/A'}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Year:</span>
                  <span style={{ fontWeight: '600', color: '#10b981' }}>
                    Year {volunteer.currentYear || 1}
                  </span>
                </div>
                {volunteer.department && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px'
                  }}>
                    <span style={{ color: '#6b7280' }}>Department:</span>
                    <span style={{ fontWeight: '600', color: '#1f2937' }}>
                      {volunteer.department}
                    </span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Total Hours:</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>
                    {volunteer.totalHours || 0}h
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Events:</span>
                  <span style={{ fontWeight: '600', color: '#8b5cf6' }}>
                    {volunteer.eventsAttended?.length || 0}
                  </span>
                </div>
              </div>

              {/* Badge */}
              <div style={{
                display: 'inline-block',
                padding: '4px 12px',
                background: '#f0fdf4',
                color: '#065f46',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                Volunteer
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results count */}
      <div style={{ 
        marginTop: '24px', 
        textAlign: 'center',
        color: '#6b7280',
        fontSize: '14px'
      }}>
        Showing {filteredVolunteers.length} of {total} volunteers
        {searchTerm && ` matching "${searchTerm}"`}
      </div>
    </div>
  )
}
