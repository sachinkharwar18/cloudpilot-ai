import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getApiBaseUrl, setApiBaseUrl } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

export default function Settings() {
  const { user, org } = useAuth()
  const [awsRole, setAwsRole] = useState('arn:aws:iam::123456789012:role/CloudPilotAccessRole')
  const [defaultRegion, setDefaultRegion] = useState('ap-south-1')
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl())
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setApiBaseUrl(apiUrl)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleResetApiUrl = () => {
    localStorage.removeItem('cp_api_url')
    setApiUrl(getApiBaseUrl())
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="Settings & Integrations" subtitle="Organization, Cloud Credentials, and Cross-Platform Config" />
          <main className="page-content">

            {saved && (
              <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', color: '#34d399', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                ✓ Settings updated successfully.
              </div>
            )}

            {/* Cloud Backend Endpoint (Universal Cross-Platform) */}
            <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                  🌐 Cloud Backend API Endpoint
                </h2>
                <span className="badge badge-info">Cross-Platform Sync</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                All devices (Mac, Windows, Android, iOS, tablets, and web) connect to this shared FastAPI backend and database.
              </p>

              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">FastAPI Backend Server URL</label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <input
                      type="url"
                      className="form-input"
                      style={{ flex: 1, minWidth: '240px', fontFamily: 'monospace' }}
                      value={apiUrl}
                      onChange={e => setApiUrl(e.target.value)}
                      placeholder="https://api.cloudpilot.ai or http://localhost:8000/api"
                      required
                    />
                    <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                      💾 Save Endpoint
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleResetApiUrl}
                      title="Reset to default environment endpoint"
                    >
                      🔄 Reset
                    </button>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Active Endpoint: <code style={{ color: '#06b6d4' }}>{apiUrl}</code>
                  </div>
                </div>
              </form>
            </div>

            {/* Organization Settings */}
            <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                🏢 Organization Details
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Multi-tenant tenant isolation and resource namespace.
              </p>

              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Active Organization Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={org?.name || 'ShopKart Production'}
                    readOnly
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tenant Organization UUID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={org?.id || 'org-7b98f23a-4421'}
                    readOnly
                    style={{ fontFamily: 'monospace' }}
                  />
                </div>
              </div>
            </div>

            {/* AWS Cloud Integration */}
            <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                ☁️ AWS Cloud Integration
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Connect customer-owned AWS EC2 fleets via secure cross-account IAM role delegation.
              </p>

              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">Cross-Account IAM Role ARN</label>
                  <input
                    type="text"
                    className="form-input"
                    value={awsRole}
                    onChange={e => setAwsRole(e.target.value)}
                    placeholder="arn:aws:iam::123456789012:role/CloudPilotAccessRole"
                    required
                  />
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    CloudPilot AI assumes this IAM role to collect CloudWatch metrics and trigger Auto-Scaling groups.
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Primary Region</label>
                  <select
                    className="form-input"
                    value={defaultRegion}
                    onChange={e => setDefaultRegion(e.target.value)}
                  >
                    <option value="ap-south-1">ap-south-1 (Mumbai)</option>
                    <option value="us-east-1">us-east-1 (N. Virginia)</option>
                    <option value="us-west-2">us-west-2 (Oregon)</option>
                    <option value="eu-west-1">eu-west-1 (Ireland)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                  Save AWS Integration
                </button>
              </form>
            </div>

            {/* User Profile */}
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                👤 User Profile
              </h2>
              <div className="grid-2" style={{ gap: '1rem', marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">User Name</label>
                  <input type="text" className="form-input" value={user?.name || 'Admin'} readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" value={user?.email || 'admin@cloudpilot.ai'} readOnly />
                </div>
              </div>
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
