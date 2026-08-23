import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { aiApi } from '../api'

export default function SuggestionsPage() {
  const [suggestions, setSuggestions] = useState([])
  const [generatedAt, setGeneratedAt] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fetched, setFetched] = useState(false)

  async function fetchSuggestions() {
    setLoading(true); setError('')
    try {
      const data = await aiApi.getSuggestions()
      setSuggestions(data.suggestions || [])
      setGeneratedAt(data.generatedAt)
      setFetched(true)
    } catch (err) {
      setError(err.message || 'Failed to get suggestions')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/icons/icon-ai.png" alt="AI" className="icon icon-md" />
              AI Suggestions
            </div>
            <div className="topbar-subtitle">Personalized tips to reduce your carbon footprint</div>
          </div>
        </div>

        {/* Hero banner */}
        <div className="suggestions-header">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <img src="/icons/icon-leaf.png" alt="Leaf" className="icon icon-2xl"
              style={{ marginBottom: '12px', filter: 'brightness(0) invert(1)' }} />
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
              Your AI Eco Advisor
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.92rem', maxWidth: '500px', lineHeight: 1.6, marginBottom: '20px' }}>
              Our AI analyzes your carbon log data from the last 30 days and generates personalized,
              actionable suggestions to help you reduce your emissions.
            </p>
            <button id="get-suggestions-btn" className="btn btn-white"
              onClick={fetchSuggestions} disabled={loading}>
              {loading ? 'Analyzing your data…' : fetched ? 'Refresh Suggestions' : 'Get My Suggestions'}
            </button>
          </div>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-60px', right: '40px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="spinner" />
            <p style={{ color: 'var(--neutral-500)', fontSize: '0.9rem', marginTop: '8px' }}>
              Analyzing your carbon data…
            </p>
          </div>
        )}

        {!loading && fetched && suggestions.length > 0 && (
          <>
            {generatedAt && (
              <div style={{ color: 'var(--neutral-400)', fontSize: '0.78rem', marginBottom: '16px' }}>
                Generated at: {new Date(generatedAt).toLocaleString()}
              </div>
            )}
            <div className="suggestion-list">
              {suggestions.map((s, i) => (
                <div key={i} className="suggestion-item" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="suggestion-num">{i + 1}</div>
                  <div className="suggestion-text">{s}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '24px', padding: '20px', background: 'var(--green-50)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--green-200)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <img src="/icons/icon-lightbulb.png" alt="Tip" className="icon icon-lg" style={{ flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, color: 'var(--green-800)', marginBottom: '6px' }}>Pro tip</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--green-700)', lineHeight: 1.6 }}>
                  Try implementing just one suggestion this week. Small consistent changes lead to the biggest long-term impact on your carbon footprint.
                </div>
              </div>
            </div>
          </>
        )}

        {!loading && !fetched && (
          <div className="empty-state">
            <img src="/icons/icon-ai.png" alt="AI" className="icon icon-2xl" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <div className="empty-state-title">Ready to get personalized advice?</div>
            <p style={{ fontSize: '0.88rem', marginBottom: '20px' }}>
              Click the button above to analyze your carbon data and receive AI-powered recommendations.
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--neutral-400)' }}>
              Tip: Log more activities first for more personalized suggestions.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
