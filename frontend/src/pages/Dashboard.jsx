import React, { useEffect, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, Trash2, ShieldCheck,
  CheckCircle, Clock, BarChart2, Users, AlertCircle, Plus
} from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, PointElement, LineElement, Filler
} from 'chart.js';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, PointElement, LineElement, Filler);

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const chartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12, weight: 600 } } } },
  scales: {
    x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { display: false } },
    y: { 
      beginAtZero: true,
      ticks: { 
        color: '#64748b', 
        font: { size: 11 },
        callback: (v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)
      }, 
      grid: { color: 'rgba(255,255,255,0.03)' } 
    },
  },
};

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentLogins, setRecentLogins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'Admin';
  const isAnalyst = user?.role === 'Analyst';

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/dashboard/summary');
        setSummary(data.data);
        if (isAdmin) {
          const { data: logins } = await api.get('/logins/recent');
          setRecentLogins(logins.data || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAdmin]);

  const defaultLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const lineData = {
    labels: (summary?.monthlyGraphData?.labels?.length > 0) ? summary.monthlyGraphData.labels : defaultLabels,
    datasets: [
      {
        label: 'Income (₹)',
        data: (summary?.monthlyGraphData?.incomeData?.length > 0) ? summary.monthlyGraphData.incomeData : defaultLabels.map(() => 0),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.2)',
        tension: 0.45, fill: true, pointRadius: 4, borderWidth: 3,
        hoverBackgroundColor: '#ffffff', hoverBorderColor: '#10b981',
      },
      {
        label: 'Expense (₹)',
        data: (summary?.monthlyGraphData?.expenseData?.length > 0) ? summary.monthlyGraphData.expenseData : defaultLabels.map(() => 0),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.2)',
        tension: 0.45, fill: true, pointRadius: 4, borderWidth: 3,
        hoverBackgroundColor: '#ffffff', hoverBorderColor: '#ef4444',
      },
    ],
  };

  const donutData = (summary && summary.categoryGraphData && summary.categoryGraphData.labels?.length > 0) ? {
    labels: summary.categoryGraphData.labels,
    datasets: [{
      data: summary.categoryGraphData.data || [],
      backgroundColor: ['#7c3aed','#10b981','#facc15','#3b82f6','#ec4899','#f97316'],
      hoverOffset: 12, borderWidth: 0,
    }],
  } : null;

  const weeklyData = (summary && summary.weeklyTrends) ? {
    labels: summary.weeklyTrends.map(w => w.week),
    datasets: [
      {
        label: 'Weekly Inflow',
        data: summary.weeklyTrends.map(w => w.income),
        backgroundColor: '#10b981',
        borderRadius: 4,
      },
      {
        label: 'Weekly Outflow',
        data: summary.weeklyTrends.map(w => w.expense),
        backgroundColor: '#ef4444',
        borderRadius: 4,
      }
    ]
  } : null;

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loading-spinner"><div className="spinner" /></div>
      </main>
    </div>
  );

  const netBalance = (summary?.totalIncome || 0) - (summary?.totalExpenses || 0);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" style={{ overflowY: 'auto', overflowX: 'hidden', padding: '2rem' }}>

        {/* ── Page Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, margin: 0 }}>
              Financial{' '}
              <span style={{ background: 'linear-gradient(135deg,#667eea,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Overview
              </span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.4rem' }}>
              <span style={{
                fontSize: '0.72rem', fontWeight: 700, padding: '2px 10px',
                borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.06em',
                background: isAdmin ? 'rgba(183,148,244,0.12)' : 'rgba(99,179,237,0.12)',
                color: isAdmin ? '#b794f4' : '#63b3ed',
                border: `1px solid ${isAdmin ? 'rgba(183,148,244,0.3)' : 'rgba(99,179,237,0.3)'}`,
              }}>{user?.role}</span>
              <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} | {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '10px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '0.82rem', fontWeight: 600 }}>
              <ShieldCheck size={16} /> Secured Environment
            </div>
          )}
        </div>

        {error && (
          <div style={{ marginBottom: '1.5rem', padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)', color: '#fc8181', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* ── Summary Cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.75rem' }}>
          {[
            { label: 'Total Revenue',    value: fmt(summary?.totalIncome),   color: '#10b981', bg: 'rgba(16,185,129,0.08)',   glow: 'rgba(16,185,129,0.12)',   icon: <TrendingUp size={22} color="#10b981" /> },
            { label: 'Total Outflow',    value: fmt(summary?.totalExpenses), color: '#f97316', bg: 'rgba(249,115,22,0.08)',   glow: 'rgba(249,115,22,0.12)',   icon: <TrendingDown size={22} color="#f97316" /> },
            { label: 'Net Balance',      value: fmt(netBalance),             color: '#a78bfa', bg: 'rgba(167,139,250,0.08)',  glow: 'rgba(167,139,250,0.12)', icon: <Wallet size={22} color="#a78bfa" /> },
          ].map(c => (
            <div key={c.label} style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px', padding: '1.5rem', boxShadow: `0 0 20px ${c.glow}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{c.label}</span>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.icon}</div>
              </div>
              <p style={{ fontSize: '1.8rem', fontWeight: 800, color: c.color, margin: 0 }}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* ── Charts ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.25rem', marginBottom: '1.75rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 800, fontSize: '1rem', margin: '0 0 1.25rem' }}>Cash Flow Trends</h3>
            <div style={{ height: '280px' }}>
              {lineData && <Line data={lineData} options={chartOpts} />}
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 800, fontSize: '1rem', margin: '0 0 1.25rem' }}>Spending Distribution</h3>
            <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {donutData ? <Doughnut data={donutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 } } } } }} /> : <p style={{ color: '#64748b' }}>No category data yet</p>}
            </div>
          </div>
        </div>

        {/* ── Weekly Performance ── */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.75rem' }}>
          <h3 style={{ fontWeight: 800, fontSize: '1rem', margin: '0 0 1.25rem' }}>Weekly Momentum</h3>
          <div style={{ height: '200px' }}>
            {weeklyData ? <Bar data={weeklyData} options={{ ...chartOpts, scales: { ...chartOpts.scales, x: { ...chartOpts.scales.x, grid: { display: false } } } }} /> : <p style={{ color: '#64748b', textAlign: 'center', paddingTop: '4rem' }}>No weekly data</p>}
          </div>
        </div>

        {/* ── Recent Transactions ── */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden', marginBottom: isAdmin ? '1.75rem' : 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 style={{ fontWeight: 800, margin: 0, fontSize: '1rem' }}>Recent Transactions</h3>
            {isAdmin && (
              <a href="/transactions" style={{ fontSize: '0.8rem', color: '#667eea', textDecoration: 'none', fontWeight: 600 }}>Manage all →</a>
            )}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Date', 'Category', 'Type', 'Amount', 'Status', ...(isAdmin ? ['Action'] : [])].map(h => (
                  <th key={h} style={{ padding: '0.8rem 1.5rem', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!summary?.recentTransactions?.length ? (
                <tr><td colSpan={isAdmin ? 6 : 5} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No transactions yet. Add some to see them here.</td></tr>
              ) : summary.recentTransactions.slice(0, 6).map((t, i) => (
                <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.9rem 1.5rem', color: '#94a3b8', fontSize: '0.85rem' }}>{new Date(t.date).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding: '0.9rem 1.5rem', fontWeight: 600 }}>{t.category}</td>
                  <td style={{ padding: '0.9rem 1.5rem' }}>
                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                      background: t.type === 'income' ? 'rgba(16,185,129,0.1)' : 'rgba(249,115,22,0.1)',
                      color: t.type === 'income' ? '#10b981' : '#f97316' }}>
                      {t.type}
                    </span>
                  </td>
                  <td style={{ padding: '0.9rem 1.5rem', fontWeight: 800, color: t.type === 'income' ? '#10b981' : '#f97316' }}>
                    {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '0.9rem 1.5rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                      background: (t.status?.toLowerCase() === 'approved' || t.status?.toLowerCase() === 'completed') ? 'rgba(16,185,129,0.1)' : 'rgba(250,204,21,0.1)',
                      color: (t.status?.toLowerCase() === 'approved' || t.status?.toLowerCase() === 'completed') ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                      {(t.status?.toLowerCase() === 'approved' || t.status?.toLowerCase() === 'completed') ? <CheckCircle size={11} /> : <Clock size={11} />}
                      {t.status || 'Pending'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td style={{ padding: '0.9rem 1.5rem' }}>
                      <button
                        onClick={async () => {
                          if (!window.confirm('Delete this transaction?')) return;
                          try { await api.delete(`/transactions/${t._id}`); window.location.reload(); } catch {}
                        }}
                        style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', background: 'rgba(252,129,129,0.1)', color: '#fc8181', border: '1px solid rgba(252,129,129,0.25)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Admin Only: Login Audit Log ── */}
        {isAdmin && (
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 style={{ fontWeight: 800, margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} color="#a78bfa" /> Login Activity Log
              </h3>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Role', 'IP Address', 'Time'].map(h => (
                    <th key={h} style={{ padding: '0.8rem 1.5rem', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!recentLogins.length ? (
                  <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No login records found</td></tr>
                ) : recentLogins.slice(0, 5).map((l, i) => (
                  <tr key={l._id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.9rem 1.5rem', color: '#cbd5e1', fontSize: '0.85rem' }}>{l.userId?.name || 'Unknown'}</td>
                    <td style={{ padding: '0.9rem 1.5rem', fontWeight: 600 }}>{l.email}</td>
                    <td style={{ padding: '0.9rem 1.5rem' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                        background: l.role === 'Admin' ? 'rgba(183,148,244,0.12)' : l.role === 'Analyst' ? 'rgba(99,179,237,0.12)' : 'rgba(148,163,184,0.1)',
                        color: l.role === 'Admin' ? '#b794f4' : l.role === 'Analyst' ? '#63b3ed' : '#94a3b8' }}>
                        {l.role}
                      </span>
                    </td>
                    <td style={{ padding: '0.9rem 1.5rem', color: '#64748b', fontSize: '0.85rem' }}>{l.ipAddress || '—'}</td>
                    <td style={{ padding: '0.9rem 1.5rem', color: '#64748b', fontSize: '0.85rem' }}>{new Date(l.createdAt || l.loginTime).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;
