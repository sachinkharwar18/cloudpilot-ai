import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { monitoringApi } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

interface LiveServer {
  server_id: string
  server_name: string
  ip_address: string
  status: string
  cpu: number
  ram: number
  latency_ms: number
  requests_per_min: number
}

export default function Monitoring() {
  const { org } = useAuth()
  const [servers, setServers] = useState<LiveServer[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [selectedServer, setSelectedServer] = useState<string>('all')
  const [autoRefresh, setAutoRefresh] = useState(true)

  const fetchMetrics = async () => {
    if (!org) return
    try {
      const res = await monitoringApi.live(org.id)
      const list: LiveServer[] = res.data.servers || []
      setServers(list)

      const timeLabel = new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      const dataPoint: any = { time: timeLabel }

      list.forEach((s) => {
        dataPoint[`${s.server_name}_cpu`] = s.cpu
        dataPoint[`${s.server_name}_latency`] = s.latency_ms
      })

      dataPoint.avgCpu = list.reduce((acc, s) => acc + s.cpu, 0) / (list.length || 1)
      dataPoint.avgRam = list.reduce((acc, s) => acc + s.ram, 0) / (list.length || 1)
      dataPoint.avgLatency = list.reduce((acc, s) => acc + s.latency_ms, 0) / (list.length || 1)

      setHistory(prev => [...prev.slice(-24), dataPoint])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchMetrics()
    if (!autoRefresh) return
    const interval = setInterval(fetchMetrics, 3000)
    return () => clearInterval(interval)
  }, [org, autoRefresh])

  const filteredServers = selectedServer === 'all'
    ? servers
    : servers.filter(s => s.server_id === selectedServer)

  const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="Live Telemetry & Monitoring" subtitle="Real-time CPU, RAM, Network Latency, and Throughput" />
          <main className="page-content">
            {/* Header controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Filter Server:</label>
                <select
                  className="form-input"
                  style={{ width: '220px', padding: '0.4rem 0.8rem' }}
                  value={selectedServer}
                  onChange={e => setSelectedServer(e.target.value)}
                >
                  <option value="all">All Servers (Aggregated)</option>
                  {servers.map(s => (
                    <option key={s.server_id} value={s.server_id}>
                      {s.server_name} ({s.ip_address})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  onClick={() => setAutoRefresh(!autoRefresh)}
                >
                  {autoRefresh ? '🟢 Auto-refresh (3s)' : '⏸️ Paused'}
                </button>
                <button
                  className="btn btn-primary"
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                  onClick={fetchMetrics}
                >
                  🔄 Poll Now
                </button>
              </div>
            </div>

            {/* Live Chart: CPU Utilization */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <div className="glass-card chart-container">
                <div className="chart-title">
                  <span>⚡ CPU Utilization (% per server)</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Updated live</span>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <Tooltip contentStyle={{ background: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                    {servers.map((s, idx) => (
                      <Line
                        key={s.server_id}
                        type="monotone"
                        dataKey={`${s.server_name}_cpu`}
                        name={s.server_name}
                        stroke={colors[idx % colors.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Live Chart: Latency */}
              <div className="glass-card chart-container">
                <div className="chart-title">
                  <span>🌐 Latency Telemetry (ms)</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Round-trip response time</span>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <Tooltip contentStyle={{ background: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    <Area
                      type="monotone"
                      dataKey="avgLatency"
                      name="Average Latency (ms)"
                      stroke="#06b6d4"
                      fill="url(#latencyGrad)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Live Metrics Table */}
            <div className="glass-card table-responsive">
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>Instance Health & Resource Saturation</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{filteredServers.length} Active Nodes</span>
              </div>
              <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Server</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>CPU Load</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>RAM Load</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Latency</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>RPM</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Health Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredServers.map((s) => (
                    <tr key={s.server_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>
                        <div>{s.server_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{s.ip_address}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div className="progress-bar" style={{ width: '80px', height: '6px' }}>
                            <div
                              className={`progress-fill ${s.cpu > 80 ? 'red' : s.cpu > 60 ? 'yellow' : 'green'}`}
                              style={{ width: `${s.cpu}%` }}
                            />
                          </div>
                          <span style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{s.cpu.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div className="progress-bar" style={{ width: '80px', height: '6px' }}>
                            <div
                              className={`progress-fill ${s.ram > 80 ? 'red' : s.ram > 60 ? 'yellow' : 'green'}`}
                              style={{ width: `${s.ram}%` }}
                            />
                          </div>
                          <span style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{s.ram.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', color: '#06b6d4', fontFamily: 'monospace' }}>
                        {s.latency_ms.toFixed(1)} ms
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', color: '#818cf8', fontWeight: 600 }}>
                        {Math.round(s.requests_per_min)}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <span className={`badge badge-${s.status === 'online' ? 'online' : 'offline'}`}>
                          {s.status}
                        </span>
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
