import React, { useEffect, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, Filter, X,
  BarChart2, PieChart, Activity, AlertCircle, Zap
} from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ExportButton from '../components/ExportButton';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement, Filler);

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const lineOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { 
    legend: { display: false },
    tooltip: {
      backgroundColor: '#ef4444', 
      titleDisplay: false,
      displayColors: false,
      padding: { top: 6, bottom: 6, left: 12, right: 12 },
      cornerRadius: 6,
      bodyFont: { size: 14, weight: 'bold', family: 'inherit' },
      callbacks: {
        title: () => '',
        label: (context) => ' ₹' + Intl.NumberFormat('en-IN').format(context.parsed.y)
      }
    }
  },
  scales: {
    x: { ticks: { color: '#64748b', font: { size: 11, weight: 600 } }, grid: { display: false } },
    y: { 
      position: 'right',
      ticks: { 
        color: '#64748b', font: { size: 11, weight: 600 },
        callback: function(value) { return '₹' + (value/1000) + 'k'; }
      }, 
      grid: { color: 'rgba(255,255,255,0.03)' },
      beginAtZero: true
    },
  },
  interaction: { mode: 'index', intersect: false }
};

const CATEGORIES = ['Food', 'Travel', 'Salary', 'Shopping', 'Healthcare', 'Entertainment', 'Utilities', 'Other'];

const AnalystDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const displayName = user?.name || 'Analyst';
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account? You will be logged out immediately.')) return;
    try {
      await api.delete('/users/me');
      logout();
      navigate('/login');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete account');
    }
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Top level Analyst Filters
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');

  const fetchAnalytics = async () => {
    try {
      const params = {};
      if (filterCategory) params.category = filterCategory;
      if (filterStart) params.startDate = filterStart;
      if (filterEnd) params.endDate = filterEnd;
      
      const { data } = await api.get('/dashboard/summary', { params });
      setSummary(data.data);
    } catch (err) {
      setError('Intelligence data stream interrupted. Check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [filterCategory, filterStart, filterEnd]);

  const clearFilters = () => {
    setFilterCategory(''); setFilterStart(''); setFilterEnd('');
  };

  const barData = (summary && summary.monthlyGraphData) ? {
    labels: summary.monthlyGraphData.labels || [],
    datasets: [
      { 
        label: 'Income (₹)', 
        data: summary.monthlyGraphData.incomeData || [], 
        backgroundColor: '#10b981', 
        borderRadius: 4,
        barPercentage: 0.6,
        categoryPercentage: 0.8
      },
      { 
        label: 'Expense (₹)', 
        data: summary.monthlyGraphData.expenseData || [], 
        backgroundColor: '#ef4444', 
        borderRadius: 4,
        barPercentage: 0.6,
        categoryPercentage: 0.8
      },
    ],
  } : null;

  const donutData = (summary && summary.categoryGraphData && summary.categoryGraphData.labels?.length > 0) ? {
    labels: summary.categoryGraphData.labels,
    datasets: [{ data: summary.categoryGraphData.data || [], backgroundColor: ['#7c3aed','#10b981','#facc15','#3b82f6','#ec4899','#f97316'], borderWidth: 0 }],
  } : null;

  if (loading && !summary) return (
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
              Analyst <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Intelligence Hub</span>
            </h1>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', alignItems: 'center' }}>
              <span className="badge badge-analyst" style={{ padding: '0.2rem 0.8rem' }}>Intelligence Division</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
             <ExportButton />
             <div style={{ position: 'relative' }}>
                <div 
                   className="sidebar-avatar" 
                   onClick={() => setShowProfileMenu(!showProfileMenu)}
                   style={{ width: '44px', height: '44px', fontSize: '1rem', background: 'var(--gradient-aurora)', boxShadow: showProfileMenu ? '0 0 0 2px var(--accent-cyan)' : '0 4px 12px rgba(34, 211, 238, 0.2)', cursor: 'pointer', transition: 'box-shadow 0.2s ease' }}
                >
                   {initials}
                </div>
             
             {showProfileMenu && (
                <>
                   <div 
                     style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 998 }} 
                     onClick={() => setShowProfileMenu(false)} 
                   />
                   <div className="card slide-up" style={{ 
                      position: 'absolute', 
                      top: 'calc(100% + 1rem)', 
                      right: 0, 
                      width: '260px', 
                      padding: '1.25rem', 
                      zIndex: 999, 
                      background: 'rgba(15, 23, 42, 0.9)', 
                      backdropFilter: 'blur(20px)', 
                      border: '1px solid rgba(255,255,255,0.08)',
                      boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem'
                   }}>
                      <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                         <p style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{displayName}</p>
                         <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role: Analyst</p>
                      </div>
                      <button 
                         className="btn-ghost" 
                         style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.1)' }}
                         onClick={() => {
                            setShowProfileMenu(false);
                            handleDeleteAccount();
                         }}
                      >
                         Delete Account
                      </button>
                   </div>
                </>
             )}
          </div>
        </div>
      </div>

        {error && <div className="alert alert-error slide-up" style={{ marginBottom: '2rem' }}><AlertCircle size={18} /> {error}</div>}

        {/* Global Dataset Filters */}
        <div className="card" style={{ padding: '1.25rem 1.75rem', marginBottom: '2.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Filter size={18} color="var(--accent-cyan)" />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Dataset Filters</span>
          </div>
          
          <div style={{ height: '24px', width: '1px', background: 'var(--border)', margin: '0 0.5rem' }} />

          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ width: 'auto', minWidth: '180px', height: '42px' }}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input type="date" value={filterStart} onChange={e => setFilterStart(e.target.value)} style={{ width: '160px', height: '42px' }} />
            <span style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.75rem' }}>TO</span>
            <input type="date" value={filterEnd} onChange={e => setFilterEnd(e.target.value)} style={{ width: '160px', height: '42px' }} />
          </div>

          <button className="btn btn-ghost" onClick={clearFilters} style={{ marginLeft: 'auto', padding: '0 1.25rem', height: '42px', color: 'var(--accent-red)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
             <Zap size={14} style={{ marginRight: '0.5rem' }} /> Reset Matrix
          </button>
        </div>

        {/* ── KPI ── */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '2.5rem' }}>
          {[
            { label: 'Total Income', value: fmt(summary?.totalIncome), color: 'green', icon: <TrendingUp size={24} /> },
            { label: 'Total Expenses', value: fmt(summary?.totalExpenses), color: 'red', icon: <TrendingDown size={24} /> },
            { label: 'Net Balance', value: fmt((summary?.totalIncome||0) - (summary?.totalExpenses||0)), color: 'blue', icon: <Wallet size={24} /> },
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginBottom: '2rem' }}>
          {/* Charts Area */}
          <div className="charts-grid">
            <div className="card">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0, letterSpacing: '-0.02em', color: 'white' }}>Monthly or weekly trends</h3>
                  <Activity size={18} color="var(--accent-cyan)" opacity={0.6} />
               </div>
               <div style={{ paddingBottom: '1.5rem', display: 'flex', gap: '1.5rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                   <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                   Income (₹)
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                   <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                   Expense (₹)
                 </div>
               </div>
               <div style={{ height: '300px' }}>{barData && <Bar data={barData} options={lineOpts} />}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="card" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                   <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', letterSpacing: '-0.02em', color: 'white' }}>Category wise totals</div>
                   <div style={{ height: '220px', display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                      {donutData && <Doughnut data={donutData} options={{ 
                          maintainAspectRatio: false, 
                          cutout: '75%', 
                          plugins: { 
                             legend: { display: false },
                             tooltip: {
                                backgroundColor: '#0f172a',
                                titleFont: { size: 13, weight: 'bold', family: 'inherit' },
                                bodyFont: { size: 14, weight: 'bold', family: 'inherit' },
                                padding: 12,
                                cornerRadius: 8,
                                displayColors: true,
                                boxWidth: 10,
                                boxHeight: 10,
                                boxPadding: 6,
                                callbacks: {
                                   label: function(context) {
                                      return '  ' + Intl.NumberFormat('en-IN').format(context.parsed);
                                   }
                                }
                             } 
                          } 
                       }} />}
                   </div>
                   {donutData && (
                     <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem', marginTop: 'auto' }}>
                       {donutData.labels.map((label, i) => (
                         <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                           <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: donutData.datasets[0].backgroundColor[i] }} />
                           {label}
                         </div>
                       ))}
                     </div>
                   )}
                </div>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
             <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <Activity size={20} color="var(--accent-indigo)" /> Recent activity
                </h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Intelligence Stream (Latest 10)</span>
             </div>
             <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                <table>
                   <thead>
                      <tr>
                         <th>Date</th>
                         <th>Category</th>
                         <th>Type</th>
                         <th>Amount</th>
                         <th>Notes</th>
                         <th>Status</th>
                         <th>Identity</th>
                      </tr>
                   </thead>
                   <tbody>
                      {summary?.recentTransactions?.length === 0 && <tr><td colSpan={7} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>The datagrid is empty. No matches found.</td></tr>}
                      {summary?.recentTransactions?.map((t, idx) => (
                         <tr key={idx}>
                            <td>{new Date(t.date).toLocaleDateString()}</td>
                            <td style={{ fontWeight: 700 }}>{t.category}</td>
                            <td>
                               <span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.65rem' }}>
                                  {(t.type || 'unknown').toUpperCase()}
                               </span>
                            </td>
                            <td style={{ padding: '1rem', fontWeight: 800, color: t.type === 'income' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                               {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                            </td>
                            <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', opacity: 0.8, maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.notes}>{t.notes || '—'}</td>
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
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AnalystDashboard;
