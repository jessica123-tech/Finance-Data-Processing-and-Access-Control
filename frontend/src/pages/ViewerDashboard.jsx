import React, { useEffect, useState } from 'react';

import { Doughnut, Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip as ChartTooltip, Legend as ChartLegend, PointElement, LineElement, ArcElement, Filler } from 'chart.js';
import {
  Bell, CreditCard, TrendingUp, TrendingDown, Wallet,
  ShieldCheck, LogOut, LayoutDashboard, User, Settings, HelpCircle, Activity
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import ExportButton from '../components/ExportButton';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, ChartLegend, PointElement, LineElement, ArcElement, Filler);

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

/* ─── helpers ──────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(n || 0);

/* ─── static sample transactions ───────────────── */
const SAMPLE_TXN = [
  { name: 'Amazon Web Services', date: '12 Oct', method: 'Card',   amount: 12450, type: 'expense', notes: 'Monthly cloud infrastructure scaling' },
  { name: 'Apple Inc. (Salary)', date: '10 Oct', method: 'Direct', amount: 85000, type: 'income',  notes: 'Quarterly performance bonus + Base' },
  { name: 'Starbucks Coffee',    date: '09 Oct', method: 'UPI',    amount: 450,   type: 'expense', notes: 'Client networking session' },
  { name: 'Zerodha Broking',    date: '08 Oct', method: 'NetBank',amount: 25000, type: 'expense', notes: 'Monthly index fund SIP investment' },
  { name: 'Upwork Global',      date: '07 Oct', method: 'PayPal', amount: 15200, type: 'income',  notes: 'UI/UX Design consulting - Phase 1' },
];

/* ─── donut colors ──────────────────────────────── */
const DONUT_COLORS = ['#7c3aed', '#10b981', '#facc15', '#3b82f6', '#ec4899', '#f97316'];

/* ─── custom tooltip for area chart ─────────────── */
const WaveTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#1e2a3a', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '12px', padding: '0.75rem 1rem', fontSize: '0.82rem'
    }}>
      <p style={{ color: '#94a3b8', marginBottom: '0.4rem' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 700 }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

/* ══════════════════════════════════════════════════
   VIEWER DASHBOARD
   ══════════════════════════════════════════════════ */
const ViewerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);

  const displayName = user?.name || 'Jessica';
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  useEffect(() => {
    api.get('/dashboard/summary')
      .then(r => setSummary(r.data.data))
      .catch(() => {});
  }, []);

  const totalIncome   = summary?.totalIncome   || 0;
  const totalExpenses = summary?.totalExpenses || 0;
  const netBalance    = totalIncome - totalExpenses;

  /* wave chart data */
  const rawWaveData = (summary?.monthlyGraphData?.labels?.length > 0) ? summary.monthlyGraphData.labels.map((label, i) => ({
    label,
    Income:  summary.monthlyGraphData.incomeData[i]  || 0,
    Expense: summary.monthlyGraphData.expenseData[i] || 0,
  })) : [
    { label: 'Jul', Income: 0, Expense: 0 },
    { label: 'Aug', Income: 0, Expense: 0 },
    { label: 'Sep', Income: 0, Expense: 0 },
    { label: 'Oct', Income: 0, Expense: 0 },
    { label: 'Nov', Income: 0, Expense: 0 },
    { label: 'Dec', Income: 0, Expense: 0 },
  ];

  const barData = {
    labels: rawWaveData.map(d => d.label),
    datasets: [
      { 
        label: 'Inflow (₹)', 
        data: rawWaveData.map(d => d.Income), 
        borderColor: '#10b981', 
        backgroundColor: 'rgba(16, 185, 129, 0.2)', 
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        borderWidth: 2,
      },
      { 
        label: 'Outflow (₹)', 
        data: rawWaveData.map(d => d.Expense), 
        borderColor: '#ef4444', 
        backgroundColor: 'rgba(239, 68, 68, 0.2)', 
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        borderWidth: 2,
      },
    ],
  };

  const weeklyData = summary?.weeklyTrends ? {
    labels: summary.weeklyTrends.map(w => w.week),
    datasets: [
      { label: 'Weekly Inflow', data: summary.weeklyTrends.map(w => w.income), backgroundColor: '#10b981', borderRadius: 4 },
      { label: 'Weekly Outflow', data: summary.weeklyTrends.map(w => w.expense), backgroundColor: '#ef4444', borderRadius: 4 }
    ]
  } : null;

  /* donut chart data */
  const chartLabels = summary?.categoryGraphData?.labels?.length > 0 ? summary.categoryGraphData.labels : ['Other'];
  const chartValues = summary?.categoryGraphData?.data?.length > 0 ? summary.categoryGraphData.data : [100];

  const donutData = {
    labels: chartLabels,
    datasets: [{
      data: chartValues,
      backgroundColor: ['#7c3aed','#10b981','#facc15','#3b82f6','#ec4899','#f97316'],
      borderWidth: 0
    }]
  };

  const handleLogout = () => { logout(); navigate('/login'); };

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

  /* ─── SIDEBAR ─────────────────────────────────── */
  const Sidebar = () => (
    <aside style={{
      width: '240px', minWidth: '240px', background: '#0f1628',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem',
      height: '100vh', overflow: 'hidden'
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', marginBottom: '2rem' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <ShieldCheck size={20} color="white" />
        </div>
        <span style={{ fontWeight: 800, fontSize: '1rem', background: 'linear-gradient(135deg,#667eea,#b794f4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          ZORVYN
        </span>
      </div>

      {/* Top Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {[ 
          { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
          { to: '/profile',   icon: <User size={18} />,           label: 'Profile Update' },
          { to: '/settings',  icon: <Settings size={18} />,       label: 'Settings' },
          { to: '/support',   icon: <HelpCircle size={18} />,     label: 'Helpline' },
        ].map(item => (
          <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.65rem 0.85rem', borderRadius: '10px',
            color: isActive ? '#a78bfa' : '#64748b',
            background: isActive ? 'rgba(124,58,237,0.12)' : 'transparent',
            border: `1px solid ${isActive ? 'rgba(167,139,250,0.25)' : 'transparent'}`,
            textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600,
            transition: 'all 0.2s',
          })}>
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Spacer pushes user info to bottom */}
      <div style={{ flex: 1 }} />

      {/* User Info at bottom */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'linear-gradient(135deg,#a18cd1,#fbc2eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: '0.9rem', color: 'white', flexShrink: 0
          }}>
            {initials}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem', color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</p>
            <span style={{ fontSize: '0.65rem', background: 'rgba(148,163,184,0.15)', color: '#94a3b8', padding: '2px 8px', borderRadius: '20px' }}>Viewer</span>
          </div>
        </div>
        <LogOut onClick={handleLogout} size={18} color="#fc8181" style={{ cursor: 'pointer', transition: 'opacity 0.2s' }} />
      </div>
    </aside>
  );

  /* ─── STATE & DATA ──────────────────────────── */
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const SIGNAL_INTERRUPTS = [
     { id: 1, type: 'audit', message: 'New transaction ledger entries verified.', time: 'Just Now', icon: <Activity size={14} color="var(--accent-cyan)" /> },
     { id: 2, type: 'security', message: 'Atmospheric Vault integrity confirmed.', time: '14m ago', icon: <ShieldCheck size={14} color="var(--accent-indigo)" /> },
     { id: 3, type: 'system', message: 'Performance report summary generated.', time: '2h ago', icon: <Bell size={14} color="#facc15" /> },
  ];

  /* ─── SUMMARY CARDS ──────────────────────────── */
  const cards = [
    { label: 'Total Income',   value: fmt(totalIncome),   color: '#10b981', glow: 'rgba(16,185,129,0.15)',  icon: <TrendingUp size={22} color="#10b981" />,  bg: 'rgba(16,185,129,0.08)'  },
    { label: 'Total Expenses', value: fmt(totalExpenses), color: '#facc15', glow: 'rgba(250,204,21,0.15)',  icon: <TrendingDown size={22} color="#facc15" />, bg: 'rgba(250,204,21,0.08)'  },
    { label: 'Net Balance',    value: fmt(netBalance),    color: '#a78bfa', glow: 'rgba(167,139,250,0.15)', icon: <Wallet size={22} color="#a78bfa" />,      bg: 'rgba(167,139,250,0.08)' },
  ];

  return (
    <div className="app-layout" style={{ background: 'var(--bg-primary)', overflow: 'hidden' }}>
      <Sidebar />

      {/* Main Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0, position: 'relative' }}>
        {/* Background Gradients */}
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(34, 211, 238, 0.05) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none', zIndex: 0 }} />
        
        <header style={{ padding: '2rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 100 }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.04em' }}>
              Welcome back, <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{displayName.split(' ')[0]}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>Your financial ecosystem is performing optimally.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
             <div style={{ position: 'relative' }}>
                <button 
                  className={`btn-ghost ${showNotifications ? 'active' : ''}`}
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={{ width: '44px', height: '44px', borderRadius: '14px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: showNotifications ? 'rgba(34, 211, 238, 0.1)' : 'transparent' }}
                >
                   <Bell size={20} color={showNotifications ? 'var(--accent-cyan)' : 'var(--text-secondary)'} />
                </button>
                <span style={{ position: 'absolute', top: '10px', right: '10px', width: '8px', height: '8px', background: 'var(--accent-cyan)', borderRadius: '50%', border: '2px solid var(--bg-primary)' }} />
                
                {/* --- NOTIFICATION DROPDOWN --- */}
                {showNotifications && (
                   <>
                      <div 
                        style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 998 }} 
                        onClick={() => setShowNotifications(false)} 
                      />
                      <div className="card slide-up" style={{ 
                         position: 'absolute', 
                         top: 'calc(100% + 1rem)', 
                         right: 0, 
                         width: '320px', 
                         padding: '1.25rem', 
                         zIndex: 999, 
                         background: 'rgba(15, 23, 42, 0.9)', 
                         backdropFilter: 'blur(20px)', 
                         border: '1px solid rgba(255,255,255,0.08)',
                         boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                      }}>
                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800 }}>Signal Interrupts</h4>
                            <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-cyan)', cursor: 'pointer' }}>CLEAR ALL</span>
                         </div>
                         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {SIGNAL_INTERRUPTS.map(sig => (
                               <div key={sig.id} style={{ display: 'flex', gap: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                     {sig.icon}
                                  </div>
                                  <div style={{ flex: 1 }}>
                                     <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: '1.4' }}>{sig.message}</p>
                                     <p style={{ margin: '0.2rem 0 0', fontSize: '0.62rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{sig.time}</p>
                                  </div>
                               </div>
                            ))}
                         </div>
                         <button 
                            className="btn-ghost" 
                            style={{ width: '100%', marginTop: '1rem', padding: '0.6rem', fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-cyan)', letterSpacing: '1px' }}
                            onClick={() => window.location.href = '/notifications'}
                         >
                            VIEW ALL TRANSMISSIONS
                         </button>
                      </div>
                   </>
                )}
             </div>
             
             <ExportButton />
             
             {/* --- USER PROFILE DROPDOWN --- */}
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
                            <p style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{displayName || 'Viewer'}</p>
                            <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role: User</p>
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
        </header>

        {/* Scrollable Integrated Layout */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 2.5rem 2.5rem', gap: '2rem', zIndex: 1, overflowY: 'auto' }}>
          
          {/* Top Row: KPIs + Identity Card */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '2rem', flexShrink: 0 }}>
            
            {/* KPI Cards */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 0, gap: '1.5rem' }}>
              {cards.map(c => (
                <div key={c.label} className="card stat-card" style={{ padding: '1.25rem' }}>
                  <div className="stat-card-header">
                    <span className="stat-label" style={{ fontSize: '0.65rem' }}>{c.label}</span>
                    <div className="stat-card-icon" style={{ width: '36px', height: '36px', borderRadius: '10px', background: c.bg }}>
                       {c.icon}
                    </div>
                  </div>
                  <p className="stat-value" style={{ fontSize: '1.75rem', color: c.color }}>{c.value}</p>
                </div>
              ))}
            </div>

            {/* Compact Premium Blue Financial Identity Card */}
            <div style={{ 
                borderRadius: '24px', 
                background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)', 
                padding: '1.25rem 1.75rem',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(30, 64, 175, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.1)',
                minHeight: '200px'
             }}>
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: '65%', height: '85%', background: 'rgba(255,255,255,0.05)', clipPath: 'polygon(100% 0, 40% 100%, 100% 100%)', zIndex: 0 }} />
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: '35%', height: '100%', background: 'rgba(0,0,0,0.1)', clipPath: 'polygon(100% 0, 0% 100%, 100% 100%)', zIndex: 0 }} />
                
                <div style={{ zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>Cardzzz</div>
                      <div style={{ width: '36px', height: '24px', background: 'linear-gradient(135deg, #f1c40f, #d4af37)', borderRadius: '4px', border: '1px solid rgba(0,0,0,0.2)' }} />
                   </div>
                   <div style={{ fontSize: '1.5rem', fontWeight: 900, fontStyle: 'italic', color: '#ffffff' }}>VISA</div>
                </div>

                <div style={{ zIndex: 1, margin: '0.5rem 0' }}>
                   <div style={{ fontSize: '1.2rem', letterSpacing: '2px', fontWeight: 700, fontFamily: 'monospace', color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.3)', whiteSpace: 'nowrap' }}>
                      3453 4262 7310 3728
                   </div>
                </div>

                <div style={{ zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                   <div>
                      <div style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', marginBottom: '2px' }}>Card Holder</div>
                      <div style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff' }}>{(displayName || 'Authorized Viewer').toUpperCase()}</div>
                   </div>
                   <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', marginBottom: '2px' }}>Expiry</div>
                      <div style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff' }}>02/30</div>
                   </div>
                </div>
             </div>
          </div>

          {/* Middle Row: Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '2rem', flexShrink: 0 }}>
               
               <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                       <Activity size={20} color="var(--accent-orange)" /> Cash Flow Dynamics
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />Inflow</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />Outflow</div>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Line data={barData} options={lineOpts} />
                  </div>
               </div>
               
               <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
                  <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '1.5rem', color: 'white' }}>Category wise totals</h3>
                   <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {chartLabels.length > 0 ? (
                      <div style={{ width: '100%', height: '260px' }}>
                        <Doughnut data={donutData} options={{ maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } }} />
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Category distribution pending.
                      </div>
                    )}
                  </div>
               </div>
          </div>

          {/* Weekly Momentum Row */}
          <div className="card" style={{ padding: '1.75rem', flexShrink: 0 }}>
             <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Activity size={20} color="var(--accent-cyan)" /> Weekly Performance Pulse
             </h3>
             <div style={{ height: '200px' }}>
                {weeklyData ? (
                   <Bar data={weeklyData} options={{ ...lineOpts, plugins: { ...lineOpts.plugins, legend: { display: true, labels: { color: '#94a3b8', font: { size: 10 } } } } }} />
                ) : (
                   <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                      Weekly trend analysis awaiting further data.
                   </div>
                )}
             </div>
          </div>

          {/* Bottom Row: Full Recent Activity */}
          <div className="card" style={{ padding: 0, flexShrink: 0 }}>
               <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Recent Activity</h3>
                  <div className="badge badge-viewer">Verification Pass</div>
               </div>
               <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                  <table style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '1.25rem 2rem' }}>Recipient / Source</th>
                        <th style={{ padding: '1.25rem 2rem' }}>Timestamp</th>
                        <th style={{ padding: '1.25rem 2rem' }}>Gateway</th>
                        <th style={{ padding: '1.25rem 2rem' }}>Flow</th>
                        <th style={{ padding: '1.25rem 2rem' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SAMPLE_TXN.map((t, i) => (
                        <tr key={i}>
                          <td style={{ padding: '1.25rem 2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: t.type === 'income' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {t.type === 'income' ? <TrendingUp size={18} color="var(--accent-green)" /> : <TrendingDown size={18} color="var(--accent-red)" />}
                              </div>
                              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{t.name}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, padding: '1.25rem 2rem' }}>{t.date}</td>
                          <td style={{ padding: '1.25rem 2rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '0.3rem 0.75rem', borderRadius: '8px', color: 'var(--text-secondary)' }}>
                               {t.method}
                            </span>
                          </td>
                          <td style={{ padding: '1.25rem 2rem' }}>
                            <span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.6rem' }}>
                              {(t.type || 'unknown').toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '1.25rem 2rem', fontWeight: 800, fontSize: '1.1rem', color: t.type === 'income' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                            {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewerDashboard;
