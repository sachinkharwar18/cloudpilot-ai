import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { lbApi } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

interface RouteLog {
  id: string
  server_id: string
  server_name: string
  algorithm: string
  response_time: number
  timestamp: string
}

export default function LoadBalancer() {
  const { org } = useAuth()
  const [algorithm, setAlgorithm] = useState<'weighted' | 'least_connections' | 'round_robin' | 'ml_aware'>('weighted')
  const [logs, setLogs] = useState<RouteLog[]>([])
  const [loading, setLoading] = useState(false)
  const [lastRoute, setLastRoute] = useState<any>(null)
  const [stats, setStats] = useState<{ [key: string]: number }>({})

  const fetchLogs = async () => {
    if (!org) return
    try {
      const res = await lbApi.logs(org.id)
      const data: RouteLog[] = res.data || []
      setLogs(data)

      // Count occurrences per server
      const counts: { [key: string]: number } = {}
      data.forEach(log => {
        counts[log.server_name] = (counts[log.server_name] || 0) + 1
      })
      setStats(counts)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [org])

  const handleDispatch = async (burstCount = 1) => {
    if (!org) return
    setLoading(true)
    try {
      for (let i = 0; i < burstCount; i++) {
        const res = await lbApi.route(org.id, algorithm)
        setLastRoute(res.data)
      }
      await fetchLogs()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Routing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="AI Load Balancer Engine" subtitle="Intelligent Traffic Distribution & Dynamic Dispatch" />
          <main className="page-content">

            {/* Algorithm Config Card */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Load Balancing Strategy
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Choose how incoming traffic requests are analyzed and routed across compute instances.
              </p>

              <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
                <div
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    cursor: 'pointer',
                    borderColor: algorithm === 'weighted' ? 'var(--accent-purple)' : 'var(--glass-border)',
                    background: algorithm === 'weighted' ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                  }}
                  onClick={() => setAlgorithm('weighted')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🧠 AI-Weighted Composite (Recommended)</div>
                    <input type="radio" checked={algorithm === 'weighted'} onChange={() => setAlgorithm('weighted')} />
                  </div>
                  <p style={{ fontSize: '0.785rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Evaluates multi-variable score: (CPU * 0.4) + (RAM * 0.3) + (Latency * 0.3) to find the least saturated node.
                  </p>
                </div>

                <div
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    cursor: 'pointer',
                    borderColor: algorithm === 'least_connections' ? 'var(--accent-purple)' : 'var(--glass-border)',
                    background: algorithm === 'least_connections' ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                  }}
                  onClick={() => setAlgorithm('least_connections')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>⚡ Least Connections</div>
                    <input type="radio" checked={algorithm === 'least_connections'} onChange={() => setAlgorithm('least_connections')} />
                  </div>
                  <p style={{ fontSize: '0.785rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Routes traffic strictly to the server with lowest current active connections / response latency.
                  </p>
                </div>

                <div
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    cursor: 'pointer',
                    borderColor: algorithm === 'round_robin' ? 'var(--accent-purple)' : 'var(--glass-border)',
                    background: algorithm === 'round_robin' ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                  }}
                  onClick={() => setAlgorithm('round_robin')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🔄 Round Robin</div>
                    <input type="radio" checked={algorithm === 'round_robin'} onChange={() => setAlgorithm('round_robin')} />
                  </div>
                  <p style={{ fontSize: '0.785rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Traditional cyclical distribution. Each server takes turns regardless of load status.
                  </p>
                </div>

                <div
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    cursor: 'pointer',
                    borderColor: algorithm === 'ml_aware' ? 'var(--accent-purple)' : 'var(--glass-border)',
                    background: algorithm === 'ml_aware' ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                  }}
                  onClick={() => setAlgorithm('ml_aware')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🔮 ML Workload Predictive</div>
                    <input type="radio" checked={algorithm === 'ml_aware'} onChange={() => setAlgorithm('ml_aware')} />
                  </div>
                  <p style={{ fontSize: '0.785rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Utilizes forecasted load models to pre-emptively divert traffic away from servers expected to spike.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => handleDispatch(1)}
                  disabled={loading}
                >
                  ⚡ Send 1 Test Request
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => handleDispatch(10)}
                  disabled={loading}
                >
                  🚀 Dispatch Burst (10 Requests)
                </button>
              </div>
            </div>

            {/* Latest Decision & Distribution */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              {/* Last Route Result */}
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Latest Routing Telemetry</h3>
                {lastRoute ? (
                  <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                      Status 200 OK — Dispatched
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Target Server:</span>
                        <div style={{ fontWeight: 700, color: '#818cf8', marginTop: '2px' }}>{lastRoute.server_name}</div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>IP:</span>
                        <div style={{ fontFamily: 'monospace', color: 'var(--text-primary)', marginTop: '2px' }}>{lastRoute.ip_address}</div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Algorithm:</span>
                        <div style={{ color: '#06b6d4', marginTop: '2px' }}>{lastRoute.algorithm}</div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Execution Latency:</span>
                        <div style={{ color: '#34d399', fontFamily: 'monospace', marginTop: '2px' }}>
  {lastRoute.response_time_ms != null && Number.isFinite(Number(lastRoute.response_time_ms))
    ? `${Number(lastRoute.response_time_ms).toFixed(2)} ms`
    : '—'}
</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.785rem', color: 'var(--text-secondary)' }}>
                      <strong>Routing Reason:</strong> {lastRoute.reason}
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Click "Send Test Request" above to observe the real-time load balancer decision.
                  </div>
                )}
              </div>

              {/* Distribution Stats */}
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Fleet Traffic Share</h3>
                {Object.keys(stats).length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {Object.entries(stats).map(([server, count]) => {
                      const total = logs.length || 1
                      const pct = Math.round((count / total) * 100)
                      return (
                        <div key={server}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 600 }}>{server}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{count} reqs ({pct}%)</span>
                          </div>
                          <div className="progress-bar" style={{ height: '8px' }}>
                            <div className="progress-fill green" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No routing records logged yet.
                  </div>
                )}
              </div>
            </div>

            {/* Routing Logs Table */}
            <div className="glass-card table-responsive">
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--glass-border)' }}>
                <span style={{ fontWeight: 600 }}>Live Dispatch Audit Logs</span>
              </div>
              <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Timestamp</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Selected Node</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Algorithm</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Decision Overhead</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.slice(0, 10).map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '0.85rem 1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        🖥️ {log.server_name}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', fontSize: '0.85rem' }}>
                        <span className="badge badge-info">{log.algorithm}</span>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', fontFamily: 'monospace', color: '#06b6d4', fontSize: '0.85rem' }}>
                        {log.response_time != null && Number.isFinite(Number(log.response_time))
  ? `${Number(log.response_time).toFixed(2)} ms`
  : '—'}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <span className="badge badge-online">200 OK</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
