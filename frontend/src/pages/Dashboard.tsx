import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { monitoringApi, serverApi, lbApi } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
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
  timestamp: string
}

const getColor = (val: number) => val > 80 ? '#ef4444' : val > 60 ? '#f59e0b' : '#10b981'
const getBarClass = (val: number) => val > 80 ? 'red' : val > 60 ? 'yellow' : 'green'

function ServerCard({ server }: { server: LiveServer }) {
  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem' }}>{server.server_name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{server.ip_address}</div>
        </div>
        <span className={`badge badge-${server.status === 'online' ? 'online' : 'offline'}`}>
          {server.status}
        </span>
      </div>

      {/* CPU */}
      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.3rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>CPU</span>
          <span className="metric-value" style={{ color: getColor(server.cpu) }}>{server.cpu.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div className={`progress-fill ${getBarClass(server.cpu)}`} style={{ width: `${server.cpu}%` }} />
        </div>
      </div>

      {/* RAM */}
      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.3rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>RAM</span>
          <span className="metric-value" style={{ color: getColor(server.ram) }}>{server.ram.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div className={`progress-fill ${getBarClass(server.ram)}`} style={{ width: `${server.ram}%` }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.6rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>LATENCY</div>
          <div className="metric-value" style={{ color: '#06b6d4', fontSize: '0.9rem' }}>{server.latency_ms.toFixed(0)}ms</div>
        </div>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.6rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>RPM</div>
          <div className="metric-value" style={{ color: '#818cf8', fontSize: '0.9rem' }}>{Math.round(server.requests_per_min)}</div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { org } = useAuth()
  const [liveData, setLiveData] = useState<LiveServer[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [serverCount, setServerCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [lastRouted, setLastRouted] = useState<any>(null)

  const fetchLive = async () => {
    if (!org) return
    try {
      const res = await monitoringApi.live(org.id)
      const servers: LiveServer[] = res.data.servers

      setLiveData(servers)
      setServerCount(servers.length)

      // Build history chart data
      const point = {
        time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        avgCpu: servers.reduce((s, sv) => s + sv.cpu, 0) / (servers.length || 1),
        avgRam: servers.reduce((s, sv) => s + sv.ram, 0) / (servers.length || 1),
        avgLatency: servers.reduce((s, sv) => s + sv.latency_ms, 0) / (servers.length || 1),
        totalRpm: servers.reduce((s, sv) => s + sv.requests_per_min, 0),
      }

      setHistory(prev => {
        const updated = [...prev, point]
        return updated.slice(-20) // Keep last 20 points
      })
    } catch {
      // Silently handle
    } finally {
      setLoading(false)
    }
  }

  const handleRoute = async () => {
    if (!org) return
    try {
      const res = await lbApi.route(org.id, 'weighted')
      setLastRouted(res.data)
    } catch (err: any) {
      alert(err.response?.data?.detail || 'No online servers available')
    }
  }

  useEffect(() => {
    fetchLive()
    const interval = setInterval(fetchLive, 3000)
    return () => clearInterval(interval)
  }, [org])

  if (loading) {
    return (
      <>
        <div className="app-bg" />
        <div className="app-layout">
          <Sidebar />
          <div className="main-content">
            <Navbar title="Dashboard" />
            <div className="loading-screen">
              <div className="spinner" />
              <p style={{ color: 'var(--text-muted)' }}>Loading dashboard...</p>
            </div>
          </div>
        </div>
      </>
    )
  }

  const avgCpu = liveData.reduce((s, sv) => s + sv.cpu, 0) / (liveData.length || 1)
  const avgRam = liveData.reduce((s, sv) => s + sv.ram, 0) / (liveData.length || 1)
  const avgLatency = liveData.reduce((s, sv) => s + sv.latency_ms, 0) / (liveData.length || 1)
  const totalRpm = liveData.reduce((s, sv) => s + sv.requests_per_min, 0)
  const onlineCount = liveData.filter(s => s.status === 'online').length

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="Dashboard" subtitle={`Organization: ${org?.name || '—'}`} />
          <main className="page-content">

            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <div className="stat-icon purple">🖥️</div>
                <div className="stat-value" style={{ color: '#818cf8' }}>{serverCount}</div>
                <div className="stat-label">Total Servers</div>
                <div className="stat-change up">↑ {onlineCount} online</div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>📊</div>
                <div className="stat-value" style={{ color: getColor(avgCpu) }}>{avgCpu.toFixed(1)}%</div>
                <div className="stat-label">Avg CPU Usage</div>
                <div className={`stat-change ${avgCpu > 70 ? 'down' : 'up'}`}>
                  {avgCpu > 70 ? '⚠ High load' : '✓ Normal'}
                </div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon blue">💾</div>
                <div className="stat-value" style={{ color: getColor(avgRam) }}>{avgRam.toFixed(1)}%</div>
                <div className="stat-label">Avg RAM Usage</div>
                <div className={`stat-change ${avgRam > 80 ? 'down' : 'up'}`}>
                  {avgRam > 80 ? '⚠ High' : '✓ Normal'}
                </div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon cyan">⚡</div>
                <div className="stat-value" style={{ color: '#06b6d4' }}>{avgLatency.toFixed(0)}ms</div>
                <div className="stat-label">Avg Latency</div>
                <div className="stat-change up">↓ {totalRpm.toFixed(0)} RPM total</div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <div className="glass-card chart-container">
                <div className="chart-title">
                  <span>📈 CPU & RAM Over Time</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Live — 3s refresh</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <Tooltip
                      contentStyle={{ background: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                    />
                    <Area type="monotone" dataKey="avgCpu" name="CPU %" stroke="#6366f1" fill="url(#cpuGrad)" strokeWidth={2} dot={false} />
                    <Area type="monotone" dataKey="avgRam" name="RAM %" stroke="#3b82f6" fill="url(#ramGrad)" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card chart-container">
                <div className="chart-title">
                  <span>🌐 Requests Per Minute</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total across all servers</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                    <Tooltip
                      contentStyle={{ background: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    />
                    <Bar dataKey="totalRpm" name="Total RPM" fill="#06b6d4" radius={[4, 4, 0, 0]} opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Server Cards + Load Balancer Test */}
            <div className="grid-2">
              {/* Server Live Cards */}
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  🖥️ Live Server Status
                </h2>
                {liveData.length === 0 ? (
                  <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🖥️</div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      No servers yet. <a href="/servers" style={{ color: '#818cf8', textDecoration: 'none' }}>Add servers →</a>
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {liveData.map(s => <ServerCard key={s.server_id} server={s} />)}
                  </div>
                )}
              </div>

              {/* Load Balancer Test Panel */}
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  ⚖️ Load Balancer Test
                </h2>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    Test the AI-powered load balancing algorithm — it will select the optimal server based on current CPU, RAM, and latency metrics.
                  </p>
                  <button id="lb-test-btn" className="btn btn-primary" style={{ width: '100%', marginBottom: '1.25rem' }} onClick={handleRoute}>
                    ⚡ Route Test Request
                  </button>

                  {lastRouted && (
                    <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '12px', padding: '1rem' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>✅ Routing Decision</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Selected Server</span>
                          <span style={{ color: '#34d399', fontWeight: 600 }}>{lastRouted.server_name}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                          <span style={{ color: 'var(--text-muted)' }}>IP Address</span>
                          <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{lastRouted.ip_address}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Algorithm</span>
                          <span className="badge badge-info">{lastRouted.algorithm}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Decision Time</span>
                          <span style={{ color: '#06b6d4', fontFamily: 'monospace' }}>{lastRouted.response_time_ms.toFixed(2)}ms</span>
                        </div>
                        <div style={{ marginTop: '0.5rem', padding: '0.6rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '3px' }}>Reason</div>
                          <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)' }}>{lastRouted.reason}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
