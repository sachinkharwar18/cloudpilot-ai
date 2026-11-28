import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNav } from '../context/NavContext'

interface NavbarProps {
  title: string
  subtitle?: string
}

export default function Navbar({ title, subtitle }: NavbarProps) {
  const { user, org } = useAuth()
  const { toggleSidebar, isInstallable, promptInstall } = useNav()

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Mobile menu trigger */}
        <button
          className="mobile-hamburger-btn"
          onClick={toggleSidebar}
          aria-label="Open navigation menu"
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>

        <div className="navbar-title-wrap">
          <div className="navbar-title">{title}</div>
          {subtitle && <div className="navbar-breadcrumb">{subtitle}</div>}
        </div>
      </div>

      <div className="navbar-actions">
        {/* PWA Install Button */}
        {isInstallable && (
          <button
            className="btn btn-install-pwa"
            onClick={promptInstall}
            title="Install CloudPilot AI as a desktop or mobile application"
          >
            <span>📲</span>
            <span className="btn-install-text">Install App</span>
          </button>
        )}

        {/* Live Status Indicator */}
        <div className="navbar-status-indicator">
          <span className="status-dot-pulse" />
          <span className="status-text">Online</span>
        </div>

        {/* Org Chip */}
        {org && (
          <div className="navbar-org-chip">
            <span className="org-icon">🏢</span>
            <span className="org-name">{org.name}</span>
          </div>
        )}

        {/* Avatar */}
        <div className="navbar-avatar" title={user?.email || 'User'}>
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  )
}
