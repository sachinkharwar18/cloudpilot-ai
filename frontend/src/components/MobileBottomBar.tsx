import React from 'react'
import { NavLink } from 'react-router-dom'
import { useNav } from '../context/NavContext'

export default function MobileBottomBar() {
  const { toggleSidebar } = useNav()

  return (
    <nav className="mobile-bottom-bar" aria-label="Mobile Navigation">
      <NavLink
        to="/dashboard"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <span className="bottom-bar-icon">📊</span>
        <span className="bottom-bar-label">Dashboard</span>
      </NavLink>

      <NavLink
        to="/servers"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <span className="bottom-bar-icon">🖥️</span>
        <span className="bottom-bar-label">Servers</span>
      </NavLink>

      <NavLink
        to="/monitoring"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <span className="bottom-bar-icon">📡</span>
        <span className="bottom-bar-label">Telemetry</span>
      </NavLink>

      <NavLink
        to="/loadbalancer"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <span className="bottom-bar-icon">⚖️</span>
        <span className="bottom-bar-label">Balancer</span>
      </NavLink>

      <button
        type="button"
        className="bottom-bar-item"
        onClick={toggleSidebar}
        aria-label="More navigation options"
      >
        <span className="bottom-bar-icon">☰</span>
        <span className="bottom-bar-label">More</span>
      </button>
    </nav>
  )
}
