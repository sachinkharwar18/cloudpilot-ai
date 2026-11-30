
import React, { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNav } from '../context/NavContext'

interface NavItemProps {
  to: string
  icon: string
  label: string
  badge?: number
  onClick?: () => void
}

const STORAGE_KEY = 'cloudpilot-alerts'

function getUnresolvedCount(): number {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return 3

    const alerts = JSON.parse(saved)

    if (!Array.isArray(alerts)) return 3

    return alerts.filter((alert: any) => !alert.resolved).length
  } catch (error) {
    console.error('Could not read alert count:', error)
    return 3
  }
}

function NavItem({ to, icon, label, badge, onClick }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
      onClick={onClick}
    >
      <span className="nav-icon">{icon}</span>
      <span>{label}</span>

      {badge !== undefined && badge > 0 && (
        <span className="nav-badge">{badge}</span>
      )}
    </NavLink>
  )
}

export default function Sidebar() {
  const { user, org, logout } = useAuth()
  const { isSidebarOpen, closeSidebar } = useNav()
  const navigate = useNavigate()

  const [unresolvedCount, setUnresolvedCount] = useState(getUnresolvedCount)

  useEffect(() => {
    const updateCount = () => {
      setUnresolvedCount(getUnresolvedCount())
    }

    window.addEventListener('alertsUpdated', updateCount)
    window.addEventListener('storage', updateCount)

    updateCount()

    return () => {
      window.removeEventListener('alertsUpdated', updateCount)
      window.removeEventListener('storage', updateCount)
    }
  }, [])

  const handleLogout = () => {
    closeSidebar()
    logout()
    navigate('/login')
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="sidebar-logo-icon">☁️</div>

            <div>
              <div className="sidebar-logo-text">CloudPilot AI</div>
              <div className="sidebar-logo-sub">Cloud Platform</div>
            </div>
          </div>

          <button
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Organization */}
        {org && (
          <div style={{ padding: '1rem 0.75rem 0.5rem' }}>
            <div className="sidebar-org">
              <div className="sidebar-org-label">Active Organization</div>
              <div className="sidebar-org-name">🏢 {org.name}</div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-title">Overview</div>

          <NavItem
            to="/dashboard"
            icon="📊"
            label="Dashboard"
            onClick={closeSidebar}
          />

          <div className="nav-section-title" style={{ marginTop: '0.5rem' }}>
            Infrastructure
          </div>

          <NavItem
            to="/servers"
            icon="🖥️"
            label="Servers"
            onClick={closeSidebar}
          />

          <NavItem
            to="/monitoring"
            icon="📡"
            label="Monitoring"
            onClick={closeSidebar}
          />

          <NavItem
            to="/loadbalancer"
            icon="⚖️"
            label="Load Balancer"
            onClick={closeSidebar}
          />

          <div className="nav-section-title" style={{ marginTop: '0.5rem' }}>
            Intelligence
          </div>

          <NavItem
            to="/predictions"
            icon="🤖"
            label="ML Predictions"
            onClick={closeSidebar}
          />

          <NavItem
            to="/alerts"
            icon="🔔"
            label="Alerts"
            badge={unresolvedCount}
            onClick={closeSidebar}
          />

          <div className="nav-section-title" style={{ marginTop: '0.5rem' }}>
            Management
          </div>

          <NavItem
            to="/settings"
            icon="⚙️"
            label="Settings"
            onClick={closeSidebar}
          />
        </nav>

        {/* User Footer */}
        <div style={{ padding: '0 0.75rem', marginTop: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.875rem',
              background: 'var(--glass-bg)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--glass-border)',
              cursor: 'pointer',
            }}
            onClick={handleLogout}
            title="Click to logout"
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
                flexShrink: 0,
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name || 'User'}
              </div>

              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Sign out →
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
