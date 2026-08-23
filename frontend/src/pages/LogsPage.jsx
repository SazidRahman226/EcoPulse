import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { logsApi } from '../api'

const CATEGORIES = ['TRAVEL', 'HOME_ENERGY', 'FOOD']
const CATEGORY_ICONS = {
  TRAVEL:      '/icons/icon-car.png',
  HOME_ENERGY: '/icons/icon-lightning.png',
  FOOD:        '/icons/icon-food.png',
}

export default function LogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({ date: today, category: 'TRAVEL', emissionsValue: '' })

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try { const data = await logsApi.getAll(); setLogs(data.slice().reverse()) } catch (_) {}
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setSuccess('')
    setSubmitting(true)
    try {
      await logsApi.create(form.date, form.category, parseFloat(form.emissionsValue))
      setSuccess('Log added successfully!')
      setForm({ date: today, category: 'TRANSIT', emissionsValue: '' })
      await load()
    } catch (err) {
      setError(err.message || 'Failed to add log')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/icons/icon-document.png" alt="Logs" className="icon icon-md" />
              Carbon Logs
            </div>
            <div className="topbar-subtitle">Record your daily carbon emissions</div>
          </div>
        </div>

        <div className="logs-layout">
          {/* Form */}
          <div className="card" style={{ alignSelf: 'flex-start' }}>
            <div className="card-header">
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>New Log Entry</span>
            </div>
            <div className="card-body">
              {error   && <div className="alert alert-error"   style={{ marginBottom: '16px' }}>{error}</div>}
              {success && <div className="alert alert-success" style={{ marginBottom: '16px' }}>{success}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="log-date">Date</label>
                  <input id="log-date" className="form-input" type="date"
                    value={form.date} max={today}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="log-category">Category</label>
                  <select id="log-category" className="form-select"
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="log-emissions">Emissions (kg CO&#8322;)</label>
                  <input id="log-emissions" className="form-input" type="number"
                    step="0.01" min="0.01" placeholder="e.g. 5.4"
                    value={form.emissionsValue}
                    onChange={e => setForm(f => ({ ...f, emissionsValue: e.target.value }))} required />
                </div>

                {/* Hints */}
                <div style={{ background: 'var(--green-50)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '0.78rem', color: 'var(--neutral-500)', lineHeight: 1.7 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--green-700)', marginBottom: '6px' }}>
                    <img src="/icons/icon-lightbulb.png" alt="Tip" className="icon icon-sm" /> Emission estimates
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <img src="/icons/icon-car.png" alt="Car" className="icon icon-xs" /> Short car trip ~2.3 kg &bull; Train commute ~0.4 kg
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <img src="/icons/icon-lightning.png" alt="Electricity" className="icon icon-xs" /> Monthly electricity ~30–120 kg
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <img src="/icons/icon-food.png" alt="Food" className="icon icon-xs" /> Plant-based meal ~0.5 kg &bull; Meat meal ~3.0 kg
                  </div>
                </div>

                <button id="log-submit" type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Save Log Entry'}
                </button>
              </form>
            </div>
          </div>

          {/* Table */}
          <div className="card">
            <div className="card-header">
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>All Logs ({logs.length})</span>
              <span className="badge badge-neutral">kg CO&#8322;</span>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {loading ? (
                <div className="spinner" />
              ) : logs.length === 0 ? (
                <div className="empty-state">
                  <img src="/icons/icon-document.png" alt="No logs" className="icon icon-2xl" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                  <div className="empty-state-title">No entries yet</div>
                  <p style={{ fontSize: '0.85rem' }}>Add your first carbon log entry on the left.</p>
                </div>
              ) : (
                <table className="log-table">
                  <thead>
                    <tr><th>#</th><th>Date</th><th>Category</th><th>CO&#8322; (kg)</th></tr>
                  </thead>
                  <tbody>
                    {logs.map((log, i) => (
                      <tr key={log.id}>
                        <td style={{ color: 'var(--neutral-400)', fontSize: '0.78rem' }}>{i + 1}</td>
                        <td>{log.date}</td>
                        <td>
                          <span className={`category-pill category-${log.category}`}>
                            <img src={CATEGORY_ICONS[log.category]} alt={log.category} className="icon icon-xs" style={{ marginRight: 4 }} />
                            {log.category}
                          </span>
                        </td>
                        <td><strong>{log.emissionsValue}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
