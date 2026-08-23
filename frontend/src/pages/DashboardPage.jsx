import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import Sidebar from '../components/Sidebar'
import { logsApi, analyticsApi } from '../api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const CATEGORY_COLORS = { TRANSIT: '#3b82f6', UTILITIES: '#f59e0b', SHOPPING: '#ec4899' }
const CATEGORY_ICONS  = { TRANSIT: '/icons/icon-car.png', UTILITIES: '/icons/icon-lightning.png', SHOPPING: '/icons/icon-shopping.png' }

function CatIcon({ cat }) {
  return <img src={CATEGORY_ICONS[cat] || '/placeholder.png'} alt={cat} className="icon icon-xs" style={{ marginRight: 4 }} />
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [trends, setTrends] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [t, l] = await Promise.all([analyticsApi.getTrends(), logsApi.getAll()])
        setTrends(t); setLogs(l)
      } catch (_) {}
      setLoading(false)
    }
    load()
  }, [])

  const totalEmissions = logs.reduce((s, l) => s + l.emissionsValue, 0)
  const latestLogs = logs.slice(-5).reverse()
  const categoryMap = {}
  logs.forEach(l => { categoryMap[l.category] = (categoryMap[l.category] || 0) + l.emissionsValue })
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value: +value.toFixed(2) }))
  const areaData = trends.map(t => ({ name: t.period, emissions: +t.totalEmissions.toFixed(2) }))

  const stats = [
    { icon: 'globe',    label: 'kg CO\u2082 Total Logged', value: totalEmissions.toFixed(1) },
    { icon: 'document', label: 'Total Log Entries',        value: logs.length },
    { icon: 'calendar', label: 'Months Tracked',           value: trends.length },
    { icon: 'trophy',   label: 'Challenge Status',         value: 'Active', small: true },
  ]

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        {/* Header */}
        <div className="topbar">
          <div>
            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/icons/icon-dashboard.png" alt="Dashboard" className="icon icon-md" />
              Dashboard
            </div>
            <div className="topbar-subtitle">Hello, {user?.email} — here's your eco overview</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/logs')}>+ Log Activity</button>
        </div>

        {loading ? <div className="spinner" /> : (
          <>
            {/* Stats */}
            <div className="stats-grid">
              {stats.map(s => (
                <div key={s.label} className="stat-card">
                  <div className="stat-icon">
                    <img src={`/icons/icon-${s.icon}.png`} alt={s.label} className="icon icon-lg" />
                  </div>
                  <div className="stat-value" style={s.small ? { fontSize: '1.4rem' } : {}}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="charts-grid">
              <div className="card">
                <div className="card-header">
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Emission Trends</span>
                  <span className="badge badge-green">Monthly</span>
                </div>
                <div className="card-body">
                  {areaData.length === 0 ? (
                    <div className="empty-state">
                      <img src="/icons/icon-chart.png" alt="No data" className="icon icon-2xl" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                      <div className="empty-state-title">No trend data yet</div>
                      <p style={{ fontSize: '0.85rem' }}>Start logging to see your trends</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={areaData}>
                        <defs>
                          <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--green-500)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--green-500)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-100)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--neutral-400)' }} />
                        <YAxis tick={{ fontSize: 11, fill: 'var(--neutral-400)' }} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--neutral-200)', boxShadow: 'var(--shadow-md)', fontSize: '0.85rem' }}
                          formatter={v => [`${v} kg CO\u2082`, 'Emissions']} />
                        <Area type="monotone" dataKey="emissions" stroke="var(--green-500)" strokeWidth={2} fill="url(#grad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>By Category</span>
                  <span className="badge badge-neutral">All time</span>
                </div>
                <div className="card-body">
                  {pieData.length === 0 ? (
                    <div className="empty-state">
                      <img src="/icons/icon-pie.png" alt="No data" className="icon icon-2xl" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                      <div className="empty-state-title">No data yet</div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                          {pieData.map(entry => <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#9ab8a6'} />)}
                        </Pie>
                        <Tooltip formatter={v => [`${v} kg CO\u2082`]} />
                        <Legend iconType="circle" iconSize={8} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Recent logs */}
            <div className="card">
              <div className="card-header">
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Recent Activity</span>
                <button className="btn btn-outline btn-sm" onClick={() => navigate('/logs')}>View all</button>
              </div>
              <div className="card-body" style={{ padding: 0 }}>
                {latestLogs.length === 0 ? (
                  <div className="empty-state">
                    <img src="/icons/icon-document.png" alt="No logs" className="icon icon-2xl" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                    <div className="empty-state-title">No logs yet</div>
                    <p style={{ fontSize: '0.85rem', marginBottom: '16px' }}>Start tracking your carbon footprint</p>
                    <button className="btn btn-primary btn-sm" onClick={() => navigate('/logs')}>Add first log</button>
                  </div>
                ) : (
                  <table className="log-table">
                    <thead><tr><th>Date</th><th>Category</th><th>Emissions</th></tr></thead>
                    <tbody>
                      {latestLogs.map(log => (
                        <tr key={log.id}>
                          <td>{log.date}</td>
                          <td>
                            <span className={`category-pill category-${log.category}`}>
                              <CatIcon cat={log.category} />{log.category}
                            </span>
                          </td>
                          <td><strong>{log.emissionsValue} kg CO&#8322;</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
