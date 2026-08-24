import { useState, useEffect } from 'react'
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
  const [challenges, setChallenges] = useState([])
  const [joined, setJoined] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [all, mine] = await Promise.all([
          challengesApi.getAll(),
          challengesApi.getMine()
        ])
        setChallenges(all)
        setJoined(new Set(mine.map(m => m.challengeId)))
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
      await challengesApi.join(id)
      setJoined(prev => new Set([...prev, id]))
    } catch (err) {
      setError(err.message || 'Failed to join challenge')
    } finally {
      setJoining(null)
    }
  }

  async function handleLeave(id) {
    if (!confirm('Are you sure you want to leave this challenge?')) return
    setJoining(id); setError('')
    try {
      await challengesApi.leave(id)
      setJoined(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    } catch (err) {
      setError(err.message || 'Failed to leave challenge')
    } finally {
      setJoining(null)
    }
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
                    {isJoined ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--green-100)', borderRadius: 'var(--radius-full)', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--green-700)' }}>
                          <img src="/icons/icon-check.png" alt="Joined" className="icon icon-sm" />
                          Joined!
                        </div>
                        <button className="btn btn-outline btn-sm" onClick={() => handleLeave(c.id)} disabled={joining === c.id} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                          {joining === c.id ? 'Leaving…' : 'Leave'}
                        </button>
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
