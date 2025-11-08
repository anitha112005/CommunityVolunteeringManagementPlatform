import React, { useState, useEffect } from 'react'
import api from '../utils/api'

export default function NGOOrganizers() {
  const [organizersByYear, setOrganizersByYear] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetchOrganizers()
  }, [])

  async function fetchOrganizers() {
    try {
      setLoading(true)
      const response = await api.get('/ngo/organizers-by-year')
      setOrganizersByYear(response?.organizersByYear || {})
      setTotal(response?.total || 0)
    } catch (error) {
      console.error('Error fetching organizers:', error)
      setOrganizersByYear({})
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  function getFilteredOrganizers() {
    let organizers = []
    
    if (selectedYear === 'all') {
      Object.values(organizersByYear).forEach(yearGroup => {
        organizers = [...organizers, ...yearGroup]
      })
    } else {
      organizers = organizersByYear[selectedYear] || []
    }

    if (searchTerm) {
      organizers = organizers.filter(o => 
        o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (o.organizationName && o.organizationName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (o.registrationNumber && o.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    return organizers
  }

  const filteredOrganizers = getFilteredOrganizers()
  const years = Object.keys(organizersByYear).sort()

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="spinner"></div>
          <p style={{ marginTop: '20px', color: '#6b7280' }}>Loading organizers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-icon">👨‍💼</span>
            Organizer Directory
          </h1>
          <p className="page-subtitle">
            View all organizers grouped by academic year
          </p>
        </div>
        <div style={{
          padding: '12px 20px',
          background: '#fef3c7',
          borderRadius: '8px',
          fontWeight: '600',
          color: '#92400e'
        }}>
          Total: {total} Organizers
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
          placeholder="Search by name, email, organization, or registration..."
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
              Year {year} ({organizersByYear[year].length})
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
              background: selectedYear === year.toString() ? '#fef3c7' : 'white',
              border: `1px solid ${selectedYear === year.toString() ? '#f59e0b' : '#e5e7eb'}`,
              borderRadius: '12px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => setSelectedYear(year.toString())}
          >
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
              {organizersByYear[year].length}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>
              Year {year}
            </div>
          </div>
        ))}
      </div>

      {/* Organizers List */}
      {filteredOrganizers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3 className="empty-state-title">No organizers found</h3>
          <p className="empty-state-text">
            {searchTerm ? 'Try adjusting your search filters' : 'No organizers registered yet'}
          </p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px'
        }}>
          {filteredOrganizers.map(organizer => (
            <div
              key={organizer._id}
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
                  src={organizer.profilePhoto}
                  alt={organizer.name}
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
                    {organizer.name}
                  </h3>
                  <p style={{ 
                    fontSize: '13px', 
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {organizer.email}
                  </p>
                </div>
              </div>

              {/* Info */}
              <div style={{ 
                display: 'grid',
                gap: '8px',
                marginBottom: '12px'
              }}>
                {organizer.organizationName && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px'
                  }}>
                    <span style={{ color: '#6b7280' }}>Organization:</span>
                    <span style={{ fontWeight: '600', color: '#1f2937' }}>
                      {organizer.organizationName}
                    </span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Registration:</span>
                  <span style={{ fontWeight: '600', color: '#1f2937' }}>
                    {organizer.registrationNumber || 'N/A'}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Year:</span>
                  <span style={{ fontWeight: '600', color: '#f59e0b' }}>
                    Year {organizer.currentYear || 1}
                  </span>
                </div>
                {organizer.department && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px'
                  }}>
                    <span style={{ color: '#6b7280' }}>Department:</span>
                    <span style={{ fontWeight: '600', color: '#1f2937' }}>
                      {organizer.department}
                    </span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Events Created:</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>
                    {organizer.eventsCreated?.length || 0}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span style={{ color: '#6b7280' }}>Events Managed:</span>
                  <span style={{ fontWeight: '600', color: '#8b5cf6' }}>
                    {organizer.eventsManaged || 0}
                  </span>
                </div>
              </div>

              {/* Badge */}
              <div style={{
                display: 'inline-block',
                padding: '4px 12px',
                background: '#fef3c7',
                color: '#92400e',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                Organizer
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
        Showing {filteredOrganizers.length} of {total} organizers
        {searchTerm && ` matching "${searchTerm}"`}
      </div>
    </div>
  )
}
