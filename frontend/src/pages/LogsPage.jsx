import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { logsApi } from '../api'

const CATEGORIES = ['TRAVEL', 'HOME_ENERGY', 'WASTE']
const CATEGORY_ICONS = {
  TRAVEL:      '/icons/icon-car.png',
  HOME_ENERGY: '/icons/icon-lightning.png',
  WASTE:       '/icons/icon-recycle.png',
}

export default function LogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const currentMonth = new Date().toISOString().slice(0, 7)
  const [form, setForm] = useState({ month: currentMonth, travelMiles: '', electricityBill: '', garbageBags: '' })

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
      const dateStr = `${form.month}-01`
      const promises = []
      
      // Activity-Based Multipliers
      if (form.travelMiles) {
        const co2 = parseFloat((parseFloat(form.travelMiles) * 0.4).toFixed(2))
        promises.push(logsApi.create(dateStr, 'TRAVEL', co2))
      }
      if (form.electricityBill) {
        const co2 = parseFloat((parseFloat(form.electricityBill) * 1.2).toFixed(2))
        promises.push(logsApi.create(dateStr, 'HOME_ENERGY', co2))
      }
      if (form.garbageBags) {
        // 5kg CO2 per bag, roughly 4 weeks per month
        const co2 = parseFloat((parseFloat(form.garbageBags) * 20).toFixed(2))
        promises.push(logsApi.create(dateStr, 'WASTE', co2))
      }
      
      if (promises.length === 0) {
        throw new Error('Please enter a value for at least one category')
      }
      
      await Promise.all(promises)
      
      setSuccess('Monthly logs added successfully!')
      setForm({ month: currentMonth, travelMiles: '', electricityBill: '', garbageBags: '' })
      await load()
    } catch (err) {
      setError(err.message || 'Failed to add log')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this log?')) return
    try {
      await logsApi.delete(id)
      await load()
    } catch (err) {
      alert(err.message || 'Failed to delete log')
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
            <div className="topbar-subtitle">Record your monthly activities and we'll calculate the CO&#8322;</div>
          </div>
        </div>

        <div className="logs-layout">
          {/* Form */}
          <div className="card" style={{ alignSelf: 'flex-start' }}>
            <div className="card-header">
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>New Monthly Entry</span>
            </div>
            <div className="card-body">
              {error   && <div className="alert alert-error"   style={{ marginBottom: '16px' }}>{error}</div>}
              {success && <div className="alert alert-success" style={{ marginBottom: '16px' }}>{success}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="log-month">Month</label>
                  <input id="log-month" className="form-input" type="month"
                    value={form.month} max={currentMonth}
                    onChange={e => setForm(f => ({ ...f, month: e.target.value }))} required />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="log-travel">
                    Total Miles Driven This Month 
                    {form.travelMiles && <span style={{ color: 'var(--green-600)', marginLeft: '8px' }}>(~ {(form.travelMiles * 0.4).toFixed(2)} kg CO&#8322;)</span>}
                  </label>
                  <input id="log-travel" className="form-input" type="number"
                    step="1" min="0" placeholder="e.g. 500"
                    value={form.travelMiles}
                    onChange={e => setForm(f => ({ ...f, travelMiles: e.target.value }))} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="log-energy">
                    Monthly Electricity Bill ($)
                    {form.electricityBill && <span style={{ color: 'var(--green-600)', marginLeft: '8px' }}>(~ {(form.electricityBill * 1.2).toFixed(2)} kg CO&#8322;)</span>}
                  </label>
                  <input id="log-energy" className="form-input" type="number"
                    step="0.01" min="0" placeholder="e.g. 120.50"
                    value={form.electricityBill}
                    onChange={e => setForm(f => ({ ...f, electricityBill: e.target.value }))} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="log-waste">
                    Garbage Bags Thrown Out (Per Week)
                    {form.garbageBags && <span style={{ color: 'var(--green-600)', marginLeft: '8px' }}>(~ {(form.garbageBags * 20).toFixed(2)} kg CO&#8322;)</span>}
                  </label>
                  <input id="log-waste" className="form-input" type="number"
                    step="1" min="0" placeholder="e.g. 3"
                    value={form.garbageBags}
                    onChange={e => setForm(f => ({ ...f, garbageBags: e.target.value }))} />
                </div>

                {/* Hints */}
                <div style={{ background: 'var(--green-50)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '0.78rem', color: 'var(--neutral-500)', lineHeight: 1.7 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--green-700)', marginBottom: '6px' }}>
                     How we calculate
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <img src="/icons/icon-car.png" alt="Car" className="icon icon-xs" /> 1 mile = ~0.4 kg CO&#8322;
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <img src="/icons/icon-lightning.png" alt="Electricity" className="icon icon-xs" /> $1 of electricity = ~1.2 kg CO&#8322;
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <img src="/icons/icon-recycle.png" alt="Waste" className="icon icon-xs" /> 1 bag of trash = ~5 kg CO&#8322;
                  </div>
                </div>

                <button id="log-submit" type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Calculate & Save Logs'}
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
                    <tr><th>#</th><th>Date</th><th>Category</th><th>CO&#8322; (kg)</th><th>Actions</th></tr>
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
                        <td><strong>{log.emissionsValue.toFixed(2)}</strong></td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(log.id)} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>Delete</button>
                        </td>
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
