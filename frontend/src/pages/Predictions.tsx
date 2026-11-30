import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { predictionApi } from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function Predictions() {
  const { org } = useAuth()
  const [forecastHours, setForecastHours] = useState(12)
  const [data, setData] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchForecast = async () => {
    if (!org) return
    setLoading(true)
    try {
      const res = await predictionApi.forecast(org.id, forecastHours)
      setData(res.data.forecast || [])
      setSummary(res.data.summary || {})
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchForecast()
  }, [org, forecastHours])
   const peakLoad =
    summary?.peak_load_pct ??
    (data.length > 0
      ? Math.max(
          ...data
            .map(item => Number(item.predicted_cpu))
            .filter(value => Number.isFinite(value))
        )
      : null)
  return (
    <>
      <div className="app-bg" />
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Navbar title="AI Workload Prediction" subtitle="Predictive Load Forecasting & Proactive Auto-Scaling" />
          <main className="page-content">

            {/* Overview Banner */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Machine Learning Workload Engine
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Trained on historical traffic patterns to anticipate spikes before application performance degrades.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className={`btn ${forecastHours === 12 ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => setForecastHours(12)}
                  >
                    Next 12 Hours
                  </button>
                  <button
                    className={`btn ${forecastHours === 24 ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => setForecastHours(24)}
                  >
                    Next 24 Hours
                  </button>
                </div>
              </div>
            </div>

            {/* AI Insights & Metrics */}
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <div className="stat-icon purple">🤖</div>
                <div className="stat-value" style={{ color: '#818cf8' }}>94.2%</div>
                <div className="stat-label">Model Accuracy</div>
                <div className="stat-change up">Random Forest Regressor</div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon cyan">📈</div>
                <div className="stat-value" style={{ color: '#06b6d4' }}>
                  {peakLoad !== null && Number.isFinite(Number(peakLoad))
  ? `${Number(peakLoad).toFixed(0)}%`
  : 'N/A'}
                </div>
                <div className="stat-label">Projected Peak Load</div>
                <div className="stat-change down">Expected in 4 hours</div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon green">🛡️</div>
                <div className="stat-value" style={{ color: '#10b981' }}>Optimal</div>
                <div className="stat-label">Auto-Scaling Plan</div>
                <div className="stat-change up">Capacity headroom safe</div>
              </div>

              <div className="glass-card stat-card">
                <div className="stat-icon orange">⚡</div>
                <div className="stat-value" style={{ color: '#f59e0b' }}>+1 EC2</div>
                <div className="stat-label">Recommended Action</div>
                <div className="stat-change up">Pre-warm at 17:30 UTC</div>
              </div>
            </div>

            {/* Forecast Chart */}
            <div className="glass-card chart-container" style={{ marginBottom: '1.5rem' }}>
              <div className="chart-title">
                <span>🔮 Predicted CPU Load vs Capacity Threshold</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Blue line: Predicted CPU % | Shaded: Confidence Band
                </span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="hour_label" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                  <Tooltip contentStyle={{ background: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="predicted_cpu"
                    name="Predicted CPU Utilization %"
                    stroke="#818cf8"
                    fill="url(#predGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="upper_bound"
                    name="Upper Confidence Band"
                    stroke="rgba(255,255,255,0.15)"
                    strokeDasharray="4 4"
                    fill="none"
                    strokeWidth={1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Smart Scaling Advice Box */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>
                💡 CloudPilot Autonomous Recommendations
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '1rem', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#818cf8', marginBottom: '0.25rem' }}>
                    1. Scheduled Workload Surge
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    A recurring traffic spike is forecasted between 18:00 UTC and 21:00 UTC (+58% request volume).
                    CloudPilot will automatically launch 1 additional <code style={{ color: '#06b6d4' }}>t3.medium</code> instance 15 minutes in advance to prevent latency degradation.
                  </p>
                </div>

                <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.08)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#34d399', marginBottom: '0.25rem' }}>
                    2. Cost Optimization Suggestion
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Overnight CPU utilization averages below 22%. Downscaling from 4 instances to 2 instances between 01:00 UTC - 06:00 UTC will reduce monthly AWS expenditure by ~34%.
                  </p>
                </div>
              </div>
            </div>

          </main>
        </div>
      </div>
    </>
  )
}
