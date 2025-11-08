import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import QRCodeLib from 'qrcode'

const EventQRCodes = () => {
  const { eventId } = useParams()
  const [qrData, setQrData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [qrImages, setQrImages] = useState({ checkIn: null, checkOut: null })
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    fetchQRCodes()
    const interval = setInterval(fetchQRCodes, 30000) // Refresh every 30 seconds
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000)
    
    return () => {
      clearInterval(interval)
      clearInterval(timeInterval)
    }
  }, [eventId])

  const fetchQRCodes = async () => {
    try {
      const response = await api.get(`/attendance/events/${eventId}/qr-codes`)
      
      // Check if we got valid data
      if (!response || typeof response !== 'object') {
        throw new Error('Invalid response from server')
      }
      
      // Check if there's an error in the response
      if (response.error) {
        throw new Error(response.error)
      }
      
      setQrData(response)
      
      // Generate QR code images
      if (response.activeQRCodes && Array.isArray(response.activeQRCodes) && response.activeQRCodes.length > 0) {
        for (const qr of response.activeQRCodes) {
          try {
            const qrImage = await QRCodeLib.toDataURL(qr.url, {
              width: 300,
              margin: 2,
              color: {
                dark: qr.type === 'CHECK_IN' ? '#10b981' : '#ef4444',
                light: '#ffffff'
              }
            })
            
            setQrImages(prev => ({
              ...prev,
              [qr.type === 'CHECK_IN' ? 'checkIn' : 'checkOut']: qrImage
            }))
          } catch (qrErr) {
            console.error('Error generating QR image:', qrErr)
          }
        }
      }
      
      setError(null)
    } catch (err) {
      console.error('Error fetching QR codes:', err)
      const errorMessage = err.error || err.message || 'Failed to load QR codes'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const regenerateQRCodes = async () => {
    try {
      setLoading(true)
      await api.post(`/attendance/events/${eventId}/qr-codes`)
      await fetchQRCodes()
      alert('QR codes regenerated successfully!')
    } catch (err) {
      alert('Failed to regenerate QR codes: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }

  const getTimeStatus = (validFrom, validUntil) => {
    const now = currentTime
    const start = new Date(validFrom)
    const end = new Date(validUntil)
    
    if (now < start) {
      const minutesUntil = Math.floor((start - now) / (1000 * 60))
      return { status: 'upcoming', text: `Active in ${minutesUntil} minutes`, color: '#f59e0b' }
    } else if (now >= start && now <= end) {
      const minutesLeft = Math.floor((end - now) / (1000 * 60))
      return { status: 'active', text: `Active (${minutesLeft} min left)`, color: '#10b981' }
    } else {
      return { status: 'expired', text: 'Expired', color: '#ef4444' }
    }
  }

  if (loading && !qrData) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p>Loading QR codes...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
        <p style={{ color: '#ef4444', marginBottom: '16px' }}>{error}</p>
        <button
          onClick={regenerateQRCodes}
          style={{
            padding: '12px 24px',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Generate QR Codes
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>
              📱 Attendance QR Codes
            </h2>
            <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
              {qrData?.event?.title}
            </p>
          </div>
          <button
            onClick={regenerateQRCodes}
            style={{
              padding: '10px 20px',
              background: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            🔄 Regenerate
          </button>
        </div>
      </div>

      {/* Active QR Codes */}
      {qrData?.activeQRCodes && qrData.activeQRCodes.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: '24px',
          marginBottom: '24px'
        }}>
          {qrData.activeQRCodes.map((qr) => {
            const timeStatus = getTimeStatus(qr.validFrom, qr.validUntil)
            const qrImage = qr.type === 'CHECK_IN' ? qrImages.checkIn : qrImages.checkOut
            
            return (
              <div
                key={qr.type}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  padding: '24px',
                  border: `3px solid ${timeStatus.color}`
                }}
              >
                {/* Type Header */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px'
                }}>
                  <h3 style={{
                    margin: 0,
                    fontSize: '20px',
                    color: qr.type === 'CHECK_IN' ? '#10b981' : '#ef4444'
                  }}>
                    {qr.type === 'CHECK_IN' ? '✅ Check-In' : '🚪 Check-Out'}
                  </h3>
                  <span style={{
                    padding: '4px 12px',
                    background: timeStatus.color,
                    color: 'white',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {timeStatus.text}
                  </span>
                </div>

                {/* QR Code Image */}
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  textAlign: 'center',
                  marginBottom: '16px'
                }}>
                  {qrImage ? (
                    <img
                      src={qrImage}
                      alt={`${qr.type} QR Code`}
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        height: 'auto'
                      }}
                    />
                  ) : (
                    <div style={{ padding: '60px 0', color: '#9ca3af' }}>
                      Generating QR code...
                    </div>
                  )}
                </div>

                {/* Details */}
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Valid From:</strong>{' '}
                    {new Date(qr.validFrom).toLocaleString()}
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Valid Until:</strong>{' '}
                    {new Date(qr.validUntil).toLocaleString()}
                  </div>
                  <div>
                    <strong>Scans:</strong> {qr.scannedCount} volunteers
                  </div>
                </div>

                {/* Download Button */}
                {qrImage && (
                  <a
                    href={qrImage}
                    download={`${qr.type}_QR_${qrData.event.title}.png`}
                    style={{
                      display: 'block',
                      marginTop: '16px',
                      padding: '10px',
                      background: '#6366f1',
                      color: 'white',
                      textAlign: 'center',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}
                  >
                    💾 Download QR Code
                  </a>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div style={{
          background: 'white',
          padding: '60px 40px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>⏰</div>
          <h3 style={{ color: '#1f2937', marginBottom: '12px', fontSize: '22px' }}>
            QR Codes Not Available Yet
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '8px', fontSize: '15px' }}>
            {qrData?.message || 'QR codes will be automatically generated at the appropriate time'}
          </p>
          
          {qrData?.timeWindows && (
            <div style={{
              marginTop: '32px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              maxWidth: '600px',
              margin: '32px auto 0'
            }}>
              {/* Check-In Window */}
              <div style={{
                padding: '20px',
                background: '#f0fdf4',
                borderRadius: '12px',
                border: '2px solid #86efac'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
                <h4 style={{ color: '#166534', marginBottom: '8px', fontSize: '16px' }}>
                  Check-In Window
                </h4>
                <div style={{ fontSize: '13px', color: '#15803d' }}>
                  <div><strong>Opens:</strong></div>
                  <div>{new Date(qrData.timeWindows.checkIn.start).toLocaleString()}</div>
                  <div style={{ marginTop: '8px' }}><strong>Closes:</strong></div>
                  <div>{new Date(qrData.timeWindows.checkIn.end).toLocaleString()}</div>
                </div>
                {qrData.timeWindows.checkIn.isActive && (
                  <div style={{
                    marginTop: '12px',
                    padding: '6px 12px',
                    background: '#22c55e',
                    color: 'white',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    🟢 ACTIVE NOW
                  </div>
                )}
              </div>

              {/* Check-Out Window */}
              <div style={{
                padding: '20px',
                background: '#fef2f2',
                borderRadius: '12px',
                border: '2px solid #fca5a5'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚪</div>
                <h4 style={{ color: '#991b1b', marginBottom: '8px', fontSize: '16px' }}>
                  Check-Out Window
                </h4>
                <div style={{ fontSize: '13px', color: '#b91c1c' }}>
                  <div><strong>Opens:</strong></div>
                  <div>{new Date(qrData.timeWindows.checkOut.start).toLocaleString()}</div>
                  <div style={{ marginTop: '8px' }}><strong>Closes:</strong></div>
                  <div>{new Date(qrData.timeWindows.checkOut.end).toLocaleString()}</div>
                </div>
                {qrData.timeWindows.checkOut.isActive && (
                  <div style={{
                    marginTop: '12px',
                    padding: '6px 12px',
                    background: '#ef4444',
                    color: 'white',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    🟢 ACTIVE NOW
                  </div>
                )}
              </div>
            </div>
          )}
          
          <p style={{
            marginTop: '24px',
            fontSize: '13px',
            color: '#9ca3af',
            fontStyle: 'italic'
          }}>
            💡 Refresh this page during the check-in or check-out window to see the QR codes
          </p>
        </div>
      )}

      {/* All QR Codes Timeline */}
      {qrData?.allQRCodes && qrData.allQRCodes.length > 0 && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginBottom: '16px', fontSize: '18px', color: '#1f2937' }}>
            📅 QR Code Schedule
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {qrData.allQRCodes.map((qr, index) => {
              const timeStatus = getTimeStatus(qr.validFrom, qr.validUntil)
              
              return (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${timeStatus.color}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ color: '#1f2937' }}>
                        {qr.type === 'CHECK_IN' ? '✅ Check-In' : '🚪 Check-Out'}
                      </strong>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                        {new Date(qr.validFrom).toLocaleString()} - {new Date(qr.validUntil).toLocaleString()}
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 12px',
                      background: timeStatus.color,
                      color: 'white',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {timeStatus.text}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default EventQRCodes
