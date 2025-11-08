import React, { useState, useEffect } from 'react'
import api from '../utils/api'

export default function NGOEventGallery() {
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [pictures, setPictures] = useState([])
  const [caption, setCaption] = useState('')
  const [newPictureUrls, setNewPictureUrls] = useState([''])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [recentPictures, setRecentPictures] = useState([])
  const [activeTab, setActiveTab] = useState('upload') // upload or gallery

  useEffect(() => {
    fetchEvents()
    fetchRecentPictures()
  }, [])

  async function fetchEvents() {
    try {
      const response = await api.listEvents()
      setEvents(response.events || [])
    } catch (error) {
      console.error('Error fetching events:', error)
    }
  }

  async function fetchRecentPictures() {
    try {
      const response = await api.get('/ngo/recent-pictures?limit=20')
      setRecentPictures(response?.pictures || [])
    } catch (error) {
      console.error('Error fetching recent pictures:', error)
      setRecentPictures([])
    }
  }

  function addPictureUrlField() {
    setNewPictureUrls([...newPictureUrls, ''])
  }

  function updatePictureUrl(index, value) {
    const updated = [...newPictureUrls]
    updated[index] = value
    setNewPictureUrls(updated)
  }

  function removePictureUrl(index) {
    const updated = newPictureUrls.filter((_, i) => i !== index)
    setNewPictureUrls(updated.length > 0 ? updated : [''])
  }

  async function handleUpload(e) {
    e.preventDefault()
    if (!selectedEvent) {
      setMessage({ type: 'error', text: 'Please select an event' })
      return
    }

    const validUrls = newPictureUrls.filter(url => url.trim() !== '')
    if (validUrls.length === 0) {
      setMessage({ type: 'error', text: 'Please provide at least one picture URL' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      await api.post(`/ngo/events/${selectedEvent}/pictures`, {
        pictures: validUrls,
        caption: caption
      })
      
      setMessage({ type: 'success', text: `Successfully uploaded ${validUrls.length} picture(s)!` })
      setNewPictureUrls([''])
      setCaption('')
      setSelectedEvent(null)
      
      // Refresh recent pictures
      await fetchRecentPictures()
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to upload pictures' })
    } finally {
      setLoading(false)
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-icon">📸</span>
            Event Gallery
          </h1>
          <p className="page-subtitle">
            Upload and manage event pictures
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '24px',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '12px'
      }}>
        <button
          onClick={() => setActiveTab('upload')}
          style={{
            padding: '8px 16px',
            border: 'none',
            background: activeTab === 'upload' ? '#10b981' : 'transparent',
            color: activeTab === 'upload' ? 'white' : '#6b7280',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: activeTab === 'upload' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          📤 Upload Pictures
        </button>
        <button
          onClick={() => setActiveTab('gallery')}
          style={{
            padding: '8px 16px',
            border: 'none',
            background: activeTab === 'gallery' ? '#10b981' : 'transparent',
            color: activeTab === 'gallery' ? 'white' : '#6b7280',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: activeTab === 'gallery' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          🖼️ Recent Gallery ({recentPictures.length})
        </button>
      </div>

      {message.text && (
        <div style={{
          padding: '12px 16px',
          marginBottom: '24px',
          borderRadius: '8px',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`
        }}>
          {message.text}
        </div>
      )}

      {/* UPLOAD TAB */}
      {activeTab === 'upload' && (
        <div style={{ 
          background: 'white', 
          padding: '32px', 
          borderRadius: '12px',
          border: '1px solid #e5e7eb'
        }}>
          <form onSubmit={handleUpload}>
            {/* Event Selection */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Select Event *
              </label>
              <select
                value={selectedEvent || ''}
                onChange={(e) => setSelectedEvent(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white'
                }}
              >
                <option value="">Choose an event...</option>
                {events.map(event => (
                  <option key={event._id} value={event._id}>
                    {event.title} - {formatDate(event.dateStart)}
                  </option>
                ))}
              </select>
            </div>

            {/* Caption */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Caption (Optional)
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a description for these pictures..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Picture URLs */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Picture URLs *
              </label>
              <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                Enter image URLs (e.g., from Imgur, Cloudinary, or your server)
              </p>
              
              {newPictureUrls.map((url, index) => (
                <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => updatePictureUrl(index, e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  {newPictureUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePictureUrl(index)}
                      style={{
                        padding: '12px 16px',
                        background: '#fee2e2',
                        color: '#991b1b',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={addPictureUrlField}
                style={{
                  padding: '8px 16px',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                + Add Another Picture
              </button>
            </div>

            {/* Info Box */}
            <div style={{
              padding: '16px',
              background: '#f0f9ff',
              border: '1px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px'
            }}>
              <p style={{ color: '#1e40af', fontSize: '14px', margin: 0 }}>
                💡 Tip: Upload images to a service like Imgur, Cloudinary, or your own server first, 
                then paste the URLs here. Each picture will be associated with the selected event.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn primary"
              style={{ width: 'auto' }}
            >
              {loading ? 'Uploading...' : '📸 Upload Pictures'}
            </button>
          </form>
        </div>
      )}

      {/* GALLERY TAB */}
      {activeTab === 'gallery' && (
        <div>
          {recentPictures.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📸</div>
              <h3 className="empty-state-title">No pictures yet</h3>
              <p className="empty-state-text">
                Upload event pictures to see them here
              </p>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '20px'
            }}>
              {recentPictures.map((picture, index) => (
                <div
                  key={index}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid #e5e7eb',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Image */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    background: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    <img
                      src={picture.url}
                      alt={picture.caption || 'Event picture'}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.parentElement.innerHTML = '<div style="color: #9ca3af; font-size: 14px;">Image not available</div>'
                      }}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ padding: '16px' }}>
                    <h3 style={{ 
                      fontSize: '14px', 
                      fontWeight: '700',
                      margin: '0 0 8px 0',
                      color: '#1f2937'
                    }}>
                      {picture.eventTitle}
                    </h3>

                    {picture.caption && (
                      <p style={{ 
                        fontSize: '13px', 
                        color: '#6b7280',
                        margin: '0 0 12px 0',
                        lineHeight: '1.5'
                      }}>
                        {picture.caption}
                      </p>
                    )}

                    <div style={{ 
                      fontSize: '12px', 
                      color: '#9ca3af',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}>
                      <div>📍 {picture.eventLocation}</div>
                      <div>📅 {formatDate(picture.eventDate)}</div>
                      <div>⏰ Uploaded {formatDate(picture.uploadedAt)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
