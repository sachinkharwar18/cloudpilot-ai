import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

interface AlertItem {
  id: string
  title: string
  server: string
  severity: 'critical' | 'warning' | 'info'
  time: string
  message: string
  resolved: boolean
}

export default function Alerts() {
  const { org } = useAuth()
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all')
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: '1',
      title: 'High CPU Saturation (> 85%)',
      server: 'web-prod-01 (10.0.1.12)',
      severity: 'critical',
      time: '12 mins ago',
      message: 'CPU consumption exceeded 85% sustained threshold for over 5 consecutive minutes.',
      resolved: false,
    },
    {
      id: '2',
      title: 'Elevated Network Latency',
      server: 'api-worker-01 (10.0.2.45)',
      severity: 'warning',
      time: '28 mins ago',
      message: 'Response round-trip latency climbed to 240ms (expected baseline < 80ms).',
      resolved: false,
    },
    {
      id: '3',
      title: 'Auto-Scaling Policy Evaluated',
      server: 'Fleet-wide',
      severity: 'info',
      time: '1 hour ago',
      message: 'Autonomous auto-scaler successfully verified health of all 4 EC2 instances.',
      resolved: true,
    },
    {
      id: '4',
      title: 'Memory Limit Warning',
      server: 'cache-gateway-01 (10.0.3.19)',
      severity: 'warning',
      time: '2 hours ago',
      message: 'RAM utilization reached 78%. Cache eviction policy active.',
      resolved: false,
    },
  ])

  const toggleResolve = (id: string) => {
    setAlerts(prev =>
      prev.map(a => (a.id === id ? { ...a, resolved: !a.resolved } : a))
    )
  }

  const filtered = filter === 'all'
    ? alerts
    : alerts.filter(a => a.severity === filter)

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="Alerts & Incident Notifications" subtitle="Real-time Infrastructure Anomaly Warnings" />
          <main className="page-content">

            {/* Filter buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  onClick={() => setFilter('all')}
                >
                  All Alerts ({alerts.length})
                </button>
                <button
                  className={`btn ${filter === 'critical' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', color: '#f87171' }}
                  onClick={() => setFilter('critical')}
                >
                  Critical ({alerts.filter(a => a.severity === 'critical').length})
                </button>
                <button
                  className={`btn ${filter === 'warning' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', color: '#fbbf24' }}
                  onClick={() => setFilter('warning')}
                >
                  Warning ({alerts.filter(a => a.severity === 'warning').length})
                </button>
              </div>

              <button
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem' }}
                onClick={() => setAlerts(prev => prev.map(a => ({ ...a, resolved: true })))}
              >
                ✓ Mark All Resolved
              </button>
            </div>

            {/* Alerts List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filtered.map(alert => (
                <div
                  key={alert.id}
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    borderLeft: `4px solid ${
                      alert.severity === 'critical' ? '#ef4444' : alert.severity === 'warning' ? '#f59e0b' : '#3b82f6'
                    }`,
                    opacity: alert.resolved ? 0.6 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{alert.title}</span>
                        <span className={`badge badge-${alert.severity === 'critical' ? 'error' : alert.severity === 'warning' ? 'warning' : 'info'}`}>
                          {alert.severity}
                        </span>
                        {alert.resolved && (
                          <span className="badge badge-online">Resolved</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Node: {alert.server} • {alert.time}
                      </div>
                    </div>

                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                      onClick={() => toggleResolve(alert.id)}
                    >
                      {alert.resolved ? 'Reopen' : '✓ Resolve'}
                    </button>
                  </div>

                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    {alert.message}
                  </p>
                </div>
              ))}
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
