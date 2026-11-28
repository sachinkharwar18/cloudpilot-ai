import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { serverApi } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

interface ServerItem {
  id: string
  server_name: string
  ip_address: string
  region: string
  instance_type: string
  status: string
  created_at: string
}

export default function Servers() {
  const { org } = useAuth()
  const [servers, setServers] = useState<ServerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    server_name: '',
    ip_address: '',
    region: 'ap-south-1 (Mumbai)',
    instance_type: 't3.micro',
  })

  const fetchServers = async () => {
    if (!org) return
    try {
      const res = await serverApi.list(org.id)
      setServers(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServers()
  }, [org])

  const handleAddServer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!org) return
    setSubmitting(true)
    try {
      await serverApi.add(org.id, form)
      setShowModal(false)
      setForm({
        server_name: '',
        ip_address: '',
        region: 'ap-south-1 (Mumbai)',
        instance_type: 't3.micro',
      })
      await fetchServers()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to add server')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleStatus = async (server: ServerItem) => {
    if (!org) return
    const newStatus = server.status === 'online' ? 'offline' : 'online'
    try {
      await serverApi.updateStatus(org.id, server.id, newStatus)
      setServers(prev =>
        prev.map(s => (s.id === server.id ? { ...s, status: newStatus } : s))
      )
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update status')
    }
  }

  const handleDelete = async (serverId: string) => {
    if (!org || !confirm('Are you sure you want to remove this server?')) return
    try {
      await serverApi.remove(org.id, serverId)
      setServers(prev => prev.filter(s => s.id !== serverId))
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete server')
    }
  }

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="Server Fleet" subtitle="Manage and monitor AWS EC2 instances" />
          <main className="page-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Registered Cloud Servers
                </h1>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  Active compute nodes connected to CloudPilot AI load balancing pool
                </p>
              </div>
              <button
                id="add-server-btn"
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
              >
                ➕ Add EC2 Server
              </button>
            </div>

            {loading ? (
              <div className="loading-screen" style={{ minHeight: '300px' }}>
                <div className="spinner" />
              </div>
            ) : servers.length === 0 ? (
              <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🖥️</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No Servers Registered Yet</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                  Add your first cloud server to start intelligent load balancing and telemetry.
                </p>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                  Add Server
                </button>
              </div>
            ) : (
              <div className="glass-card table-responsive">
                <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '1rem 1.25rem' }}>Server Name</th>
                      <th style={{ padding: '1rem 1.25rem' }}>IP Address</th>
                      <th style={{ padding: '1rem 1.25rem' }}>Region</th>
                      <th style={{ padding: '1rem 1.25rem' }}>Instance Type</th>
                      <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                      <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servers.map(server => (
                      <tr
                        key={server.id}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                      >
                        <td style={{ padding: '1rem 1.25rem', fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>🖥️</span>
                            <span>{server.server_name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.25rem', fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {server.ip_address}
                        </td>
                        <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {server.region}
                        </td>
                        <td style={{ padding: '1rem 1.25rem' }}>
                          <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                            {server.instance_type}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1.25rem' }}>
                          <span className={`badge badge-${server.status === 'online' ? 'online' : 'offline'}`}>
                            {server.status}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                              onClick={() => toggleStatus(server)}
                              title="Toggle between online and offline simulation"
                            >
                              {server.status === 'online' ? '⏸️ Stop' : '▶️ Start'}
                            </button>
                            <button
                              className="btn btn-danger"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                              onClick={() => handleDelete(server.id)}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Add Server Modal */}
            {showModal && (
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0,0,0,0.7)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 999,
                }}
              >
                <div className="glass-card" style={{ width: '100%', maxWidth: '480px', padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Add New Cloud Server</h2>
                    <button
                      onClick={() => setShowModal(false)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '1.25rem', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleAddServer}>
                    <div className="form-group">
                      <label className="form-label">Server Identifier</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. web-prod-03"
                        value={form.server_name}
                        onChange={e => setForm(f => ({ ...f, server_name: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Private / Public IP Address</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 10.0.1.52 or 54.210.12.8"
                        value={form.ip_address}
                        onChange={e => setForm(f => ({ ...f, ip_address: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">AWS Region</label>
                      <select
                        className="form-input"
                        value={form.region}
                        onChange={e => setForm(f => ({ ...f, region: e.target.value }))}
                      >
                        <option value="ap-south-1 (Mumbai)">ap-south-1 (Mumbai)</option>
                        <option value="us-east-1 (N. Virginia)">us-east-1 (N. Virginia)</option>
                        <option value="us-west-2 (Oregon)">us-west-2 (Oregon)</option>
                        <option value="eu-west-1 (Ireland)">eu-west-1 (Ireland)</option>
                        <option value="ap-southeast-1 (Singapore)">ap-southeast-1 (Singapore)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">EC2 Instance Size</label>
                      <select
                        className="form-input"
                        value={form.instance_type}
                        onChange={e => setForm(f => ({ ...f, instance_type: e.target.value }))}
                      >
                        <option value="t3.micro">t3.micro (2 vCPU, 1 GB RAM)</option>
                        <option value="t3.small">t3.small (2 vCPU, 2 GB RAM)</option>
                        <option value="t3.medium">t3.medium (2 vCPU, 4 GB RAM)</option>
                        <option value="c5.large">c5.large (2 vCPU, 4 GB Compute Optimized)</option>
                        <option value="m5.large">m5.large (2 vCPU, 8 GB General Purpose)</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => setShowModal(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        disabled={submitting}
                      >
                        {submitting ? 'Registering...' : 'Add Server'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  )
}
