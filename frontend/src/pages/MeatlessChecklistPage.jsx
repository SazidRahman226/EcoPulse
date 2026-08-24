import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { challengesApi } from '../api'

const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_EMOJIS = ['🌱', '🥦', '🥗', '🌿', '🍃', '🥕', '🎉']

export default function MeatlessChecklistPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [days, setDays] = useState(Array(7).fill(false))
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(null)
  const [error, setError] = useState('')

  const completedCount = days.filter(Boolean).length
  const progressPercent = Math.round((completedCount / 7) * 100)
  const isComplete = completedCount === 7

  useEffect(() => {
    async function load() {
      try {
        const progress = await challengesApi.getProgress(id)
        const dayState = Array(7).fill(false)
        progress.forEach(p => {
          if (p.dayNumber >= 1 && p.dayNumber <= 7) {
            dayState[p.dayNumber - 1] = p.completed
          }
        })
        setDays(dayState)
      } catch (err) {
        setError(err.message || 'Failed to load progress')
      }
      setLoading(false)
    }
    load()
  }, [id])

  async function handleToggle(dayNum) {
    setToggling(dayNum)
    setError('')
    try {
      const result = await challengesApi.toggleDay(id, dayNum)
      setDays(prev => {
        const next = [...prev]
        next[dayNum - 1] = result.completed
        return next
      })
    } catch (err) {
      setError(err.message || 'Failed to update')
    } finally {
      setToggling(null)
    }
  }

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
              🥬 Meatless Week Checklist
            </div>
            <div className="topbar-subtitle">Track your meat-free journey day by day</div>
          </div>
          <span className={`badge ${isComplete ? 'badge-gold' : 'badge-green'}`}>
            {isComplete ? '🎉 Complete!' : `${completedCount}/7 days`}
          </span>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        {/* Progress bar */}
        <div className="checklist-progress-container">
          <div className="checklist-progress-header">
            <span className="checklist-progress-label">Weekly Progress</span>
            <span className="checklist-progress-value">{progressPercent}%</span>
          </div>
          <div className="checklist-progress-bar">
            <div
              className={`checklist-progress-fill${isComplete ? ' complete' : ''}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {isComplete && (
            <div className="checklist-complete-msg">
              🎊 Amazing! You completed the entire Meatless Week challenge!
            </div>
          )}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="checklist-grid">
            {days.map((checked, i) => (
              <div
                key={i}
                className={`checklist-day-card${checked ? ' checked' : ''}${toggling === i + 1 ? ' toggling' : ''}`}
              >
                <div className="checklist-day-emoji">{DAY_EMOJIS[i]}</div>
                <div className="checklist-day-number">Day {i + 1}</div>
                <div className="checklist-day-label">{DAY_LABELS[i]}</div>
                <button
                  className={`checklist-toggle-btn${checked ? ' checked' : ''}`}
                  onClick={() => handleToggle(i + 1)}
                  disabled={toggling === i + 1}
                  id={`toggle-day-${i + 1}`}
                >
                  {toggling === i + 1 ? (
                    <span className="checklist-btn-spinner" />
                  ) : checked ? (
                    <>✓ Completed</>
                  ) : (
                    <>Mark Complete</>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
