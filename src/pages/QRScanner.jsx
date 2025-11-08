import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import api from '../utils/api'

const QRScanner = () => {
  const { code } = useParams() // If coming from scanned URL
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(!code)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [processing, setProcessing] = useState(false)
  const scannerRef = useRef(null)
  const isInitializing = useRef(false)

  useEffect(() => {
    // If code is provided in URL, auto-scan it
    if (code) {
      handleScan(code)
    } else if (!scannerRef.current && !isInitializing.current) {
      // Initialize scanner only once
      initializeScanner()
    }

    return () => {
      // Cleanup scanner on unmount
      cleanupScanner()
    }
  }, [code])

  const cleanupScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear().catch(err => {
          console.log('Scanner already cleared:', err)
        })
      } catch (err) {
        console.log('Scanner cleanup error:', err)
      }
      scannerRef.current = null
      isInitializing.current = false
    }
  }

  const initializeScanner = () => {
    // Prevent double initialization
    if (scannerRef.current || isInitializing.current) {
      console.log('Scanner already exists or is initializing, skipping...')
      return
    }

    isInitializing.current = true

    // Wait for DOM element to be ready
    setTimeout(() => {
      const element = document.getElementById('qr-reader')
      if (!element) {
        console.error('QR reader element not found')
        isInitializing.current = false
        return
      }

      // Clear any existing content in the element
      element.innerHTML = ''

      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        false
      )

      scannerRef.current = scanner
      isInitializing.current = false
      
      scanner.render(onScanSuccess, onScanError)

      function onScanSuccess(decodedText) {
        scanner.clear().catch(err => console.log('Clear error:', err))
        scannerRef.current = null
        // Extract code from URL if it's a full URL
        let extractedCode = decodedText
        if (decodedText.includes('/scan/')) {
          extractedCode = decodedText.split('/scan/')[1]
        }
        handleScan(extractedCode)
      }

      function onScanError(err) {
        // Ignore scanning errors (happens frequently)
      }
    }, 100)
  }

  const stopScanning = () => {
    cleanupScanner()
    setScanning(false)
    navigate('/my-registrations')
  }

  const handleScan = async (scannedCode) => {
    setProcessing(true)
    setScanning(false)
    setError(null)

    try {
      // Validate code format
      if (!scannedCode || scannedCode.trim() === '') {
        throw {
          error: 'Invalid code',
          message: 'The scanned code is empty or invalid'
        }
      }

      console.log('Scanning code:', scannedCode.trim())
      const response = await api.post(`/attendance/scan/${scannedCode.trim()}`, {})
      
      setResult({
        success: true,
        message: response.message || 'Attendance marked successfully!',
        attendance: response.attendance,
        details: response.attendance
      })
      
      // Auto-redirect after 3 seconds
      setTimeout(() => {
        navigate('/my-registrations')
      }, 3000)
      
    } catch (err) {
      console.error('Scan error:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
      
      // Extract detailed error information from API response
      // The err object is the JSON response from the API (see api.js line 10: if (!res.ok) throw data)
      const errorType = err.error || 'Unknown error'
      const errorMessage = err.message || err.error || 'An error occurred while scanning'
      
      console.log('Error type:', errorType)
      console.log('Error message:', errorMessage)
      
      setError(errorType)
      setResult({
        success: false,
        message: errorMessage,
        errorType: errorType,
        details: err
      })
    } finally {
      setProcessing(false)
    }
  }

  const resetScanner = () => {
    cleanupScanner()
    setResult(null)
    setError(null)
    setScanning(true)
    setTimeout(() => {
      initializeScanner()
    }, 200)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxWidth: '500px',
        width: '100%',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '24px',
          color: 'white',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>📱</div>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
            Attendance QR Scanner
          </h2>
          <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontSize: '14px' }}>
            Scan QR code to mark your attendance
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: '24px' }}>
          {processing && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                fontSize: '64px',
                animation: 'spin 1s linear infinite',
                marginBottom: '16px'
              }}>
                ⏳
              </div>
              <p style={{ color: '#6b7280' }}>Processing...</p>
            </div>
          )}

          {scanning && !processing && (
            <div>
              <div id="qr-reader" style={{ width: '100%' }}></div>
              <div style={{
                marginTop: '16px',
                padding: '12px',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#1e40af'
              }}>
                💡 <strong>Tip:</strong> Position the QR code within the frame. Make sure you have good lighting.
              </div>
              
              {/* Stop Scanning Button */}
              <button
                onClick={stopScanning}
                style={{
                  width: '100%',
                  marginTop: '16px',
                  padding: '12px 24px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#dc2626'}
                onMouseLeave={(e) => e.target.style.background = '#ef4444'}
              >
                ⏹️ Stop Scanning
              </button>
            </div>
          )}

          {result && !processing && (
            <div style={{ textAlign: 'center' }}>
              {/* Success/Error Icon */}
              <div style={{
                fontSize: '80px',
                marginBottom: '16px'
              }}>
                {result.success ? '✅' : '❌'}
              </div>

              {/* Message */}
              <h3 style={{
                color: result.success ? '#10b981' : '#ef4444',
                marginBottom: '12px',
                fontSize: '20px'
              }}>
                {result.success ? 'Success!' : (result.errorType || 'Error')}
              </h3>
              <p style={{ 
                color: result.success ? '#6b7280' : '#ef4444', 
                marginBottom: '12px',
                fontSize: '15px',
                fontWeight: result.success ? 'normal' : '600'
              }}>
                {result.message}
              </p>
              
              {/* Additional error details */}
              {!result.success && result.errorType && (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fca5a5',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '20px'
                }}>
                  <p style={{ 
                    color: '#991b1b', 
                    fontSize: '13px',
                    margin: 0,
                    lineHeight: '1.6'
                  }}>
                    {result.errorType === 'Not registered' && (
                      <>
                        <strong>❗ Registration Required</strong><br/>
                        You have not registered for this specific event. Please:<br/>
                        1. Go to "All Events" and register for this event<br/>
                        2. Wait for organizer approval<br/>
                        3. Then scan the QR code to mark attendance
                      </>
                    )}
                    {result.errorType === 'Invalid QR code' && (
                      <>
                        <strong>❗ Invalid Code</strong><br/>
                        This QR code is not valid or has been deactivated.
                      </>
                    )}
                    {result.errorType === 'QR code expired' && (
                      <>
                        <strong>❗ Code Expired</strong><br/>
                        The check-in/check-out window has closed for this event.
                      </>
                    )}
                    {result.errorType === 'QR code not yet valid' && (
                      <>
                        <strong>❗ Too Early</strong><br/>
                        This QR code is not yet active. Please wait for the event to start.
                      </>
                    )}
                    {result.errorType === 'Already checked in' && (
                      <>
                        <strong>❗ Already Checked In</strong><br/>
                        You have already marked your check-in for this event.
                      </>
                    )}
                    {result.errorType === 'Already checked out' && (
                      <>
                        <strong>❗ Already Checked Out</strong><br/>
                        You have already marked your check-out for this event.
                      </>
                    )}
                    {result.errorType === 'Not checked in' && (
                      <>
                        <strong>❗ Check-In Required</strong><br/>
                        You must check in first before you can check out.
                      </>
                    )}
                  </p>
                </div>
              )}

              {/* Attendance Details */}
              {result.success && result.attendance && (
                <div style={{
                  background: '#f9fafb',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  textAlign: 'left'
                }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#1f2937' }}>Event:</strong>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>
                      {result.attendance.event || 'Event information not available'}
                    </div>
                  </div>
                  
                  {/* Attendance Percentage - PROMINENTLY DISPLAYED */}
                  <div style={{ 
                    marginBottom: '12px', 
                    padding: '12px', 
                    background: result.attendance.attendancePercentage === 100 ? '#d1fae5' : '#fef3c7',
                    borderRadius: '8px',
                    border: `2px solid ${result.attendance.attendancePercentage === 100 ? '#10b981' : '#f59e0b'}`
                  }}>
                    <strong style={{ color: '#1f2937' }}>Attendance:</strong>
                    <div style={{ 
                      fontSize: '32px', 
                      fontWeight: 'bold',
                      color: (result.attendance.attendancePercentage || 0) === 100 ? '#10b981' : '#f59e0b',
                      marginTop: '4px'
                    }}>
                      {result.attendance.attendancePercentage || 0}%
                    </div>
                    {(result.attendance.attendancePercentage || 0) === 50 && (
                      <div style={{ fontSize: '12px', color: '#92400e', marginTop: '4px' }}>
                        ⏳ {result.attendance.nextStep || 'Scan check-out QR to earn 100%'}
                      </div>
                    )}
                    {(result.attendance.attendancePercentage || 0) === 100 && (
                      <div style={{ fontSize: '12px', color: '#065f46', marginTop: '4px' }}>
                        ✅ Full attendance completed!
                      </div>
                    )}
                  </div>
                  
                  {result.attendance.type === 'CHECK_IN' && result.attendance.checkInTime && (
                    <div style={{ marginBottom: '8px' }}>
                      <strong style={{ color: '#1f2937' }}>Check-in Time:</strong>
                      <div style={{ color: '#6b7280', fontSize: '14px' }}>
                        {new Date(result.attendance.checkInTime).toLocaleString()}
                      </div>
                    </div>
                  )}
                  
                  {result.attendance.type === 'CHECK_OUT' && (
                    <>
                      {result.attendance.checkOutTime && (
                        <div style={{ marginBottom: '8px' }}>
                          <strong style={{ color: '#1f2937' }}>Check-out Time:</strong>
                          <div style={{ color: '#6b7280', fontSize: '14px' }}>
                            {new Date(result.attendance.checkOutTime).toLocaleString()}
                          </div>
                        </div>
                      )}
                      <div>
                        <strong style={{ color: '#1f2937' }}>Hours Logged:</strong>
                        <div style={{ color: '#10b981', fontSize: '18px', fontWeight: 'bold' }}>
                          {typeof result.attendance.hoursLogged === 'number' && !isNaN(result.attendance.hoursLogged)
                            ? result.attendance.hoursLogged.toFixed(1)
                            : '0.0'} hours
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Rewards Information - NEW */}
              {result.success && result.rewards && (
                <div style={{
                  background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                  padding: '16px',
                  borderRadius: '12px',
                  marginBottom: '20px',
                  border: '2px solid #f59e0b'
                }}>
                  <div style={{ fontSize: '24px', textAlign: 'center', marginBottom: '8px' }}>
                    🏆 Rewards Earned!
                  </div>
                  <div style={{ 
                    fontSize: '16px', 
                    fontWeight: '600',
                    color: '#92400e',
                    textAlign: 'center',
                    marginBottom: '12px'
                  }}>
                    {result.rewards.message}
                  </div>
                  
                  {result.rewards.badgesEarned && result.rewards.badgesEarned.length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      <strong style={{ color: '#78350f' }}>Badges Unlocked:</strong>
                      <div style={{ 
                        display: 'flex', 
                        gap: '8px', 
                        flexWrap: 'wrap',
                        marginTop: '8px'
                      }}>
                        {result.rewards.badgesEarned.map((badge, idx) => (
                          <div key={idx} style={{
                            background: '#fff',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#92400e',
                            border: '1px solid #fbbf24'
                          }}>
                            {badge.icon} {badge.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px' }}>
                {!result.success && (
                  <button
                    onClick={resetScanner}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      background: '#6366f1',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    📱 Scan Again
                  </button>
                )}
                <button
                  onClick={() => navigate('/my-registrations')}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    background: result.success ? '#10b981' : '#f3f4f6',
                    color: result.success ? 'white' : '#374151',
                    border: result.success ? 'none' : '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {result.success ? '✓ Done' : 'Cancel'}
                </button>
              </div>

              {result.success && (
                <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '12px' }}>
                  Redirecting to My Registrations in 3 seconds...
                </p>
              )}
            </div>
          )}

          {/* Manual Entry */}
          {!processing && !result && (
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
                or enter code manually
              </p>
              <button
                onClick={() => {
                  const code = prompt('Enter QR code:')
                  if (code) handleScan(code)
                }}
                style={{
                  padding: '10px 20px',
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: '#374151'
                }}
              >
                ⌨️ Enter Code Manually
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default QRScanner
