import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { challengesApi } from '../api'

// Map index to challenge-themed icons
const CHALLENGE_ICONS = [
  '/icons/icon-leaf.png',
  '/icons/icon-bike.png',
  '/icons/icon-sun.png',
  '/icons/icon-ocean.png',
  '/icons/icon-recycle.png',
  '/icons/icon-tree.png',
  '/icons/icon-lightning.png',
  '/icons/icon-food.png',
]

export default function ChallengesPage() {
  const navigate = useNavigate()
  const [challenges, setChallenges] = useState([])
  const [joined, setJoined] = useState(new Set())
  const [myChallenges, setMyChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(null)
  const [error, setError] = useState('')
  const [progressData, setProgressData] = useState({})

  useEffect(() => {
    async function load() {
      try {
        const [all, mine] = await Promise.all([
          challengesApi.getAll(),
          challengesApi.getMine()
        ])
        setChallenges(all)
        setMyChallenges(mine)
        setJoined(new Set(mine.map(m => m.challengeId)))

        // Load progress for joined challenges that have sub-goals
        const progressPromises = mine
          .filter(m => m.challengeType === 'CHECKLIST' || m.challengeType === 'DISTANCE')
          .map(async m => {
            try {
              const progress = await challengesApi.getProgress(m.challengeId)
              return { challengeId: m.challengeId, progress, challengeType: m.challengeType, target: m.target }
            } catch {
              return { challengeId: m.challengeId, progress: [], challengeType: m.challengeType, target: m.target }
            }
          })

        const progressResults = await Promise.all(progressPromises)
        const pData = {}
        progressResults.forEach(r => {
          if (r.challengeType === 'CHECKLIST') {
            const completed = r.progress.filter(p => p.completed).length
            pData[r.challengeId] = { type: 'CHECKLIST', completed, total: r.target }
          } else if (r.challengeType === 'DISTANCE') {
            const totalDist = r.progress.reduce((sum, p) => sum + (p.distanceKm || 0), 0)
            pData[r.challengeId] = { type: 'DISTANCE', distance: totalDist, target: r.target }
          }
        })
        setProgressData(pData)
      } catch (err) {
        setError(err.message || 'Failed to load challenges')
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleJoin(id) {
    setJoining(id); setError('')
    try {
      const result = await challengesApi.join(id)
      setJoined(prev => new Set([...prev, id]))
      setMyChallenges(prev => [...prev, result])
    } catch (err) {
      setError(err.message || 'Failed to join challenge')
    } finally {
      setJoining(null)
    }
  }

  async function handleLeave(id) {
    if (!confirm('Are you sure you want to leave this challenge? All progress will be lost.')) return
    setJoining(id); setError('')
    try {
      await challengesApi.leave(id)
      setJoined(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setMyChallenges(prev => prev.filter(m => m.challengeId !== id))
      setProgressData(prev => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    } catch (err) {
      setError(err.message || 'Failed to leave challenge')
    } finally {
      setJoining(null)
    }
  }

  function getChallengeType(challengeId) {
    const c = challenges.find(ch => ch.id === challengeId)
    return c?.challengeType || 'GENERIC'
  }

  function renderProgressIndicator(challengeId) {
    const pd = progressData[challengeId]
    if (!pd) return null

    if (pd.type === 'CHECKLIST') {
      const pct = Math.round((pd.completed / pd.total) * 100)
      return (
        <div className="challenge-mini-progress">
          <div className="challenge-mini-bar">
            <div className="challenge-mini-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="challenge-mini-label">{pd.completed}/{pd.total} days</span>
        </div>
      )
    }

    if (pd.type === 'DISTANCE') {
      const pct = Math.min(100, Math.round((pd.distance / pd.target) * 100))
      return (
        <div className="challenge-mini-progress">
          <div className="challenge-mini-bar">
            <div className="challenge-mini-fill distance" style={{ width: `${pct}%` }} />
          </div>
          <span className="challenge-mini-label">{pd.distance.toFixed(1)}/{pd.target} km</span>
        </div>
      )
    }

    return null
  }

  function renderSubGoalButton(challengeId) {
    const type = getChallengeType(challengeId)
    if (type === 'CHECKLIST') {
      return (
        <button
          className="btn btn-outline btn-sm challenge-subgoal-btn checklist"
          onClick={() => navigate(`/challenges/${challengeId}/checklist`)}
          id={`checklist-${challengeId}`}
        >
          📋 View Checklist
        </button>
      )
    }
    if (type === 'DISTANCE') {
      return (
        <button
          className="btn btn-outline btn-sm challenge-subgoal-btn distance"
          onClick={() => navigate(`/challenges/${challengeId}/tracker`)}
          id={`tracker-${challengeId}`}
        >
          🚴 Start Tracking
        </button>
      )
    }
    return null
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/icons/icon-trophy.png" alt="Challenges" className="icon icon-md" />
              Eco Challenges
            </div>
            <div className="topbar-subtitle">Join challenges to build sustainable habits</div>
          </div>
          <span className="badge badge-green">{joined.size} joined</span>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        {loading ? (
          <div className="spinner" />
        ) : challenges.length === 0 ? (
          <div className="empty-state">
            <img src="/icons/icon-trophy.png" alt="No challenges" className="icon icon-2xl" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div className="empty-state-title">No challenges available yet</div>
            <p style={{ fontSize: '0.85rem' }}>Check back soon for new eco challenges!</p>
          </div>
        ) : (
          <>
            {joined.size > 0 && (
              <div className="alert alert-success" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src="/icons/icon-celebrate.png" alt="Celebrate" className="icon icon-sm" />
                You're participating in {joined.size} challenge{joined.size !== 1 ? 's' : ''}! Keep up the great work.
              </div>
            )}

            <div className="challenges-grid">
              {challenges.map((c, i) => {
                const isJoined = joined.has(c.id)
                return (
                  <div key={c.id} className={`challenge-card${isJoined ? ' joined' : ''}`}>
                    <div className="challenge-icon">
                      <img src={CHALLENGE_ICONS[i % CHALLENGE_ICONS.length]} alt="Challenge" className="icon icon-xl" />
                    </div>
                    <div>
                      <div className="challenge-title">{c.title}</div>
                      <div className="challenge-metric" style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <img src="/icons/icon-globe.png" alt="Metric" className="icon icon-xs" />
                        Metric: <strong>{c.localizedMetric}</strong>
                      </div>
                    </div>
                    <div className="challenge-target">
                      <span style={{ color: 'var(--neutral-500)', fontSize: '0.82rem' }}>Target</span>
                      <span className="challenge-target-val">{c.target} {c.localizedMetric}</span>
                    </div>

                    {isJoined && renderProgressIndicator(c.id)}

                    {isJoined ? (
                      <div className="challenge-joined-actions">
                        <div className="challenge-joined-status">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--green-100)', borderRadius: 'var(--radius-full)', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--green-700)' }}>
                            <img src="/icons/icon-check.png" alt="Joined" className="icon icon-sm" />
                            Joined!
                          </div>
                          <button className="btn btn-outline btn-sm" onClick={() => handleLeave(c.id)} disabled={joining === c.id} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                            {joining === c.id ? 'Leaving…' : 'Leave'}
                          </button>
                        </div>
                        {renderSubGoalButton(c.id)}
                      </div>
                    ) : (
                      <button className="btn btn-primary btn-sm" onClick={() => handleJoin(c.id)}
                        disabled={joining === c.id} id={`join-challenge-${c.id}`}>
                        {joining === c.id ? 'Joining…' : 'Join Challenge'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
