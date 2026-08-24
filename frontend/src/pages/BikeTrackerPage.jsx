import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { challengesApi } from '../api'

// Haversine formula to calculate distance between two GPS coordinates
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export default function BikeTrackerPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [target, setTarget] = useState(100)
  const [totalDistance, setTotalDistance] = useState(0)
  const [sessionDistance, setSessionDistance] = useState(0)
  const [tracking, setTracking] = useState(false)
  const [gpsStatus, setGpsStatus] = useState('idle') // idle, acquiring, active, error
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [logs, setLogs] = useState([])

  const watchIdRef = useRef(null)
  const lastPosRef = useRef(null)
  const sessionDistRef = useRef(0)

  const remaining = Math.max(0, target - totalDistance)
  const progressPercent = Math.min(100, Math.round((totalDistance / target) * 100))
  const isComplete = totalDistance >= target

  // Load existing progress
  useEffect(() => {
    async function load() {
      try {
        const [mine, progress] = await Promise.all([
          challengesApi.getMine(),
          challengesApi.getProgress(id)
        ])
        const myChallenge = mine.find(m => String(m.challengeId) === String(id))
        if (myChallenge) {
          setTarget(myChallenge.target || 100)
        }
        const total = progress.reduce((sum, p) => sum + (p.distanceKm || 0), 0)
        setTotalDistance(total)
        setLogs(progress.filter(p => p.distanceKm > 0).sort((a, b) =>
          new Date(b.loggedAt) - new Date(a.loggedAt)
        ))
      } catch (err) {
        setError(err.message || 'Failed to load progress')
      }
      setLoading(false)
    }
    load()
  }, [id])

  // Cleanup GPS on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  const handleStartTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }

    setTracking(true)
    setGpsStatus('acquiring')
    setSessionDistance(0)
    sessionDistRef.current = 0
    lastPosRef.current = null
    setError('')

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setGpsStatus('active')

        if (lastPosRef.current) {
          const dist = haversineDistance(
            lastPosRef.current.lat,
            lastPosRef.current.lon,
            latitude,
            longitude
          )
          // Only count movement > 5 meters to filter GPS noise
          if (dist > 0.005) {
            sessionDistRef.current += dist
            setSessionDistance(sessionDistRef.current)
          }
        }
        lastPosRef.current = { lat: latitude, lon: longitude }
      },
      (err) => {
        setGpsStatus('error')
        setError(`GPS Error: ${err.message}`)
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    )
  }, [])

  const handleStopTracking = useCallback(async () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }

    setTracking(false)
    setGpsStatus('idle')

    const dist = sessionDistRef.current
    if (dist > 0.01) {
      setSaving(true)
      try {
        await challengesApi.logDistance(id, Math.round(dist * 100) / 100)
        setTotalDistance(prev => prev + dist)
        setLogs(prev => [{
          distanceKm: Math.round(dist * 100) / 100,
          loggedAt: new Date().toISOString()
        }, ...prev])
      } catch (err) {
        setError(err.message || 'Failed to save distance')
      } finally {
        setSaving(false)
      }
    }

    setSessionDistance(0)
    sessionDistRef.current = 0
    lastPosRef.current = null
  }, [id])

  // SVG circular progress ring
  const radius = 80
  const stroke = 10
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/challenges')}
              style={{ marginBottom: '8px', gap: '6px' }}>
              ← Back to Challenges
            </button>
            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              🚴 Bike to Work Tracker
            </div>
            <div className="topbar-subtitle">Track your cycling distance with GPS</div>
          </div>
          <div className="tracker-gps-badge" data-status={gpsStatus}>
            <span className="tracker-gps-dot" />
            {gpsStatus === 'idle' && 'GPS Ready'}
            {gpsStatus === 'acquiring' && 'Acquiring GPS…'}
            {gpsStatus === 'active' && 'GPS Active'}
            {gpsStatus === 'error' && 'GPS Error'}
          </div>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="tracker-layout">
            {/* Progress ring */}
            <div className="tracker-ring-card">
              <div className="tracker-ring-container">
                <svg height={radius * 2} width={radius * 2} className="tracker-ring-svg">
                  <circle
                    stroke="var(--neutral-200)"
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                  />
                  <circle
                    className={`tracker-ring-progress${isComplete ? ' complete' : ''}`}
                    stroke={isComplete ? 'var(--green-500)' : 'url(#ring-gradient)'}
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                  />
                  <defs>
                    <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--green-400)" />
                      <stop offset="100%" stopColor="var(--green-700)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="tracker-ring-text">
                  <div className="tracker-ring-value">{totalDistance.toFixed(1)}</div>
                  <div className="tracker-ring-unit">/ {target} km</div>
                </div>
              </div>

              <div className="tracker-stats">
                <div className="tracker-stat">
                  <span className="tracker-stat-label">Remaining</span>
                  <span className="tracker-stat-value">{remaining.toFixed(1)} km</span>
                </div>
                <div className="tracker-stat">
                  <span className="tracker-stat-label">Progress</span>
                  <span className="tracker-stat-value">{progressPercent}%</span>
                </div>
                <div className="tracker-stat">
                  <span className="tracker-stat-label">Sessions</span>
                  <span className="tracker-stat-value">{logs.length}</span>
                </div>
              </div>

              {isComplete && (
                <div className="tracker-complete-msg">
                  🏆 Congratulations! You've completed the Bike to Work challenge!
                </div>
              )}
            </div>

            {/* Tracking controls */}
            <div className="tracker-controls-card">
              <div className="tracker-session-display">
                <div className="tracker-session-label">Current Session</div>
                <div className="tracker-session-value">
                  {sessionDistance.toFixed(2)} <span className="tracker-session-unit">km</span>
                </div>
              </div>

              {!tracking ? (
                <button
                  className="btn btn-primary btn-lg btn-full tracker-start-btn"
                  onClick={handleStartTracking}
                  disabled={saving}
                  id="start-tracking"
                >
                  <span className="tracker-btn-icon">▶</span>
                  Start Tracking
                </button>
              ) : (
                <button
                  className="btn btn-danger btn-lg btn-full tracker-stop-btn"
                  onClick={handleStopTracking}
                  disabled={saving}
                  id="stop-tracking"
                >
                  <span className="tracker-btn-icon">■</span>
                  {saving ? 'Saving…' : 'Stop & Save'}
                </button>
              )}

              {tracking && (
                <div className="tracker-live-indicator">
                  <span className="tracker-live-dot" />
                  Tracking your ride…
                </div>
              )}
            </div>

            {/* Session history */}
            {logs.length > 0 && (
              <div className="tracker-history-card">
                <div className="tracker-history-title">Session History</div>
                <div className="tracker-history-list">
                  {logs.map((log, i) => (
                    <div key={i} className="tracker-history-item">
                      <div className="tracker-history-icon">🚴</div>
                      <div className="tracker-history-details">
                        <span className="tracker-history-dist">{log.distanceKm} km</span>
                        <span className="tracker-history-date">
                          {new Date(log.loggedAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
