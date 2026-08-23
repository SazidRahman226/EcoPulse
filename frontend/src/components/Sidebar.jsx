import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

const navItems = [
  { to: '/dashboard', icon: '/icons/icon-dashboard.png', label: 'Dashboard' },
  { to: '/logs', icon: '/icons/icon-document.png', label: 'Carbon Logs' },
  { to: '/challenges', icon: '/icons/icon-trophy.png', label: 'Challenges' },
  { to: '/suggestions', icon: '/icons/icon-ai.png', label: 'AI Suggestions' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src="/placeholder.png" alt="EcoPulse logo" />
        <span className="sidebar-logo-text">EcoPulse</span>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Menu</div>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <img src={item.icon} alt={item.label} className="icon icon-sm nav-icon" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ marginBottom: '8px', fontSize: '0.78rem', color: 'var(--neutral-500)', padding: '0 4px' }}>
          Signed in as<br />
          <strong style={{ color: 'var(--neutral-700)' }}>{user?.email}</strong>
        </div>
        <button className="btn btn-ghost btn-sm btn-full" onClick={handleLogout} style={{ justifyContent: 'flex-start', gap: '8px' }}>
          <img src="/icons/icon-signout.png" alt="Sign out" className="icon icon-sm" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
