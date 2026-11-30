
import React, { useState } from 'react'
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

const STORAGE_KEY = 'cloudpilot-alerts'

const defaultAlerts: AlertItem[] = [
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
]

function loadAlerts(): AlertItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Alert loading failed:', error)
  }

  return defaultAlerts
}

export default function Alerts() {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all')
  const [alerts, setAlerts] = useState<AlertItem[]>(loadAlerts)

  const saveAlerts = (updatedAlerts: AlertItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAlerts))
      setAlerts(updatedAlerts)
      window.dispatchEvent(new Event('alertsUpdated'))
    } catch (error) {
      console.error('Alert saving failed:', error)
      alert('Could not save alert changes.')
    }
  }

  const toggleResolve = (id: string) => {
    const updatedAlerts = alerts.map(alert =>
      alert.id === id
        ? { ...alert, resolved: !alert.resolved }
        : alert
    )

    saveAlerts(updatedAlerts)
  }

  const markAllResolved = () => {
    saveAlerts(
      alerts.map(alert => ({ ...alert, resolved: true }))
    )
  }

  const filtered =
    filter === 'all'
      ? alerts
      : alerts.filter(alert => alert.severity === filter)

  const unresolvedCount = alerts.filter(alert => !alert.resolved).length

  return (
    <>
      <div className="app-bg" />

      <div className="app-layout">
        <Sidebar />

        <div className="main-content">
          <Navbar
            title="Alerts & Incident Notifications"
            subtitle="Real-time Infrastructure Anomaly Warnings"
          />

          <main className="page-content">

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilter('all')}
                >
                  All Alerts ({alerts.length})
                </button>

                <button
                  className={`btn ${filter === 'critical' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilter('critical')}
                  style={{ color: '#f87171' }}
                >
                  Critical ({alerts.filter(a => a.severity === 'critical').length})
                </button>

                <button
                  className={`btn ${filter === 'warning' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilter('warning')}
                  style={{ color: '#fbbf24' }}
                >
                  Warning ({alerts.filter(a => a.severity === 'warning').length})
                </button>

                <button
                  className={`btn ${filter === 'info' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilter('info')}
                >
                  Info ({alerts.filter(a => a.severity === 'info').length})
                </button>
              </div>

              <button
                className="btn btn-secondary"
                onClick={markAllResolved}
                disabled={unresolvedCount === 0}
              >
                ✓ Mark All Resolved
              </button>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              {filtered.length === 0 ? (
                <div className="glass-card" style={{
                  padding: '2rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)'
                }}>
                  No alerts found in this category.
                </div>
              ) : (
                filtered.map(alert => (
                  <div
                    key={alert.id}
                    className="glass-card"
                    style={{
                      padding: '1.25rem',
                      borderLeft: `4px solid ${
                        alert.severity === 'critical'
                          ? '#ef4444'
                          : alert.severity === 'warning'
                            ? '#f59e0b'
                            : '#3b82f6'
                      }`,
                      opacity: alert.resolved ? 0.6 : 1,
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          flexWrap: 'wrap'
                        }}>
                          <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                            {alert.title}
                          </span>

                          <span className={`badge badge-${
                            alert.severity === 'critical'
                              ? 'error'
                              : alert.severity === 'warning'
                                ? 'warning'
                                : 'info'
                          }`}>
                            {alert.severity}
                          </span>

                          {alert.resolved && (
                            <span className="badge badge-online">
                              Resolved
                            </span>
                          )}
                        </div>

                        <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          marginTop: '2px'
                        }}>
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

                    <p style={{
                      fontSize: '0.825rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.5rem'
                    }}>
                      {alert.message}
                    </p>
                  </div>
                ))
              )}
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
