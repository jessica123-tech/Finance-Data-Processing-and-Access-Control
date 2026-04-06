import React, { useEffect, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, Trash2, ShieldCheck, Edit, Plus,
  CheckCircle, Clock, Users, AlertCircle, Activity, LifeBuoy
} from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ExportButton from '../components/ExportButton';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
  },
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [recentLogins, setRecentLogins] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [pendingQueries, setPendingQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data: sumData } = await api.get('/dashboard/summary');
        setSummary(sumData.data);

        const [logins, users, queries] = await Promise.all([
          api.get('/logins'),
          api.get('/users'),
          api.get('/queries')
        ]);

        setRecentLogins(logins.data.data || []);
        setRecentUsers(users.data.data || []);
        setPendingQueries(queries.data.data.filter(q => q.status === 'pending') || []);
      } catch (err) {
        setError('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const lineData = (summary && summary.monthlyGraphData) ? {
    labels: summary.monthlyGraphData.labels || [],
    datasets: [
      { label: 'Income (₹)', data: summary.monthlyGraphData.incomeData || [], borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', tension: 0.4, fill: true },
      { label: 'Expense (₹)', data: summary.monthlyGraphData.expenseData || [], borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.1)', tension: 0.4, fill: true },
    ],
  } : null;

  const donutData = (summary && summary.categoryGraphData && summary.categoryGraphData.labels?.length > 0) ? {
    labels: summary.categoryGraphData.labels,
    datasets: [{ data: summary.categoryGraphData.data || [], backgroundColor: ['#7c3aed', '#10b981', '#facc15', '#3b82f6', '#ec4899', '#f97316'], borderWidth: 0 }],
  } : null;

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></main>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Admin <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Commander</span>
            </h1>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', alignItems: 'center' }}>
              <span className="badge badge-admin" style={{ padding: '0.2rem 0.8rem' }}>System Root</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <ExportButton />
            <button className="btn btn-primary" onClick={() => navigate('/transactions')} style={{ height: '48px', padding: '0 1.5rem' }}>
              <Plus size={18} /> New Transaction
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error slide-up" style={{ marginBottom: '2rem' }}><AlertCircle size={18} /> {error}</div>}

        {/* ── KPI ── */}
        <div className="stats-grid">
          {[
            { label: 'Total Income', value: fmt(summary?.totalIncome), color: 'green', icon: <TrendingUp size={24} /> },
            { label: 'Total Expenses', value: fmt(summary?.totalExpenses), color: 'red', icon: <TrendingDown size={24} /> },
            { label: 'Net Balance', value: fmt((summary?.totalIncome || 0) - (summary?.totalExpenses || 0)), color: 'blue', icon: <Wallet size={24} /> },
          ].map(c => (
            <div key={c.label} className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-label">{c.label}</span>
                <div className={`stat-card-icon ${c.color}`}>{c.icon}</div>
              </div>
              <p className={`stat-value ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* ── Charts ── */}
        <div className="charts-grid">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0, letterSpacing: '-0.02em' }}>Monthly or weekly trends</h3>
              <Activity size={18} color="var(--accent-cyan)" opacity={0.6} />
            </div>
            <div style={{ height: '280px' }}>{lineData && <Line data={lineData} options={chartOpts} />}</div>
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '2rem', letterSpacing: '-0.02em' }}>Category wise totals</h3>
            <div style={{ height: '280px', display: 'flex', justifyContent: 'center', position: 'relative' }}>
              {donutData && <Doughnut data={donutData} options={{ maintainAspectRatio: false, cutout: '75%', plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 10, weight: 600 }, padding: 20, usePointStyle: true } } } }} />}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          {/* User Mgmt Preview */}
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800, fontSize: '1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ShieldCheck size={20} color="var(--accent-indigo)" /> Workforce Status
              </h3>
              <button onClick={() => navigate('/users')} className="btn-ghost" style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)', cursor: 'pointer', background: 'transparent', color: 'var(--accent-cyan)' }}>View Registry</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {recentUsers.slice(0, 6).map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{u.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}><span className={`badge badge-${u.role.toLowerCase()}`}>{u.role}</span></td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <span style={{ fontSize: '0.65rem', padding: '0.2rem 0.6rem', fontWeight: 800, borderRadius: '100px', background: u.isActive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: u.isActive ? 'var(--accent-green)' : 'var(--accent-red)', border: u.isActive ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(239,68,68,0.2)' }}>
                        {u.isActive ? 'OPERATIONAL' : 'OFFLINE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pending Queries Preview */}
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800, fontSize: '1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <LifeBuoy size={20} color="var(--accent-orange)" /> Support Tickets
              </h3>
              <button onClick={() => navigate('/support')} className="btn-ghost" style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)', cursor: 'pointer', background: 'transparent', color: 'var(--accent-cyan)' }}>Handle All</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {pendingQueries.length === 0 ? <tr><td style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No pending tickets currently.</td></tr> : null}
                {pendingQueries.slice(0, 4).map(q => (
                  <tr key={q._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{q.userName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-orange)', fontWeight: 600 }}>PRIORITY ESCALATION</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '220px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Detailed Transactions ── */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 800, margin: 0, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>Recent activity</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Live Audit Stream</span>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Entity</th>
                  <th>Flow</th>
                  <th>Amount</th>
                  <th>Intelligence</th>
                  <th>Status</th>
                  <th>Identity</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!summary?.recentTransactions?.length ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Void sequence. No data found.</td></tr> : summary.recentTransactions.slice(0, 5).map(t => (
                  <tr key={t._id}>
                    <td>{new Date(t.date).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 700 }}>{t.category}</td>
                    <td>
                      <span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.65rem' }}>
                        {(t.type || 'unknown').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontWeight: 800, color: t.type === 'income' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>₹{t.amount.toLocaleString('en-IN')}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', opacity: 0.8, maxWidth: '180px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.notes}>{t.notes || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: (t.status?.toLowerCase() === 'completed' || t.status?.toLowerCase() === 'approved') ? 'var(--accent-green)' : 'var(--accent-orange)' }} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: (t.status?.toLowerCase() === 'completed' || t.status?.toLowerCase() === 'approved') ? 'var(--accent-green)' : 'var(--accent-orange)' }}>{t.status}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div className="sidebar-avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem', background: 'var(--gradient-aurora)', color: 'white' }}>
                          {(t.createdBy?.name || 'System Origin').charAt(0)}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>{t.createdBy?.name || 'System Origin'}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button onClick={async () => { if (window.confirm('Erase record from ledger?')) { await api.delete(`/transactions/${t._id}`); window.location.reload(); } }} className="btn-ghost" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
