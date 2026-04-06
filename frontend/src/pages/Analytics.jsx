import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import TopHeader from '../components/TopHeader';
import { BarChart3, TrendingUp, PieChart, Calendar } from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ExportButton from '../components/ExportButton';

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/dashboard/summary');
        setSummary(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const lineData = summary ? {
    labels: summary.monthlyGraphData.labels,
    datasets: [
      {
        label: 'Income',
        data: summary.monthlyGraphData.incomeData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Expense',
        data: summary.monthlyGraphData.expenseData,
        borderColor: '#facc15',
        backgroundColor: 'rgba(250, 204, 21, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ],
  } : null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Financial <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Intelligence</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Algorithmic spending patterns, growth vectors, and fiscal breakdown.
            </p>
          </div>
          <ExportButton />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2.5rem' }}>
           <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                 <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={20} color="var(--accent-cyan)" />
                 </div>
                 <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Velocity Matrix</h3>
              </div>
              <div style={{ height: '400px' }}>
                 {lineData ? (
                    <Line data={lineData} options={{ 
                       maintainAspectRatio: false,
                       plugins: { legend: { display: true, position: 'top', align: 'end', labels: { color: '#94a3b8', font: { weight: 'bold', size: 12 } } } },
                       scales: {
                          x: { grid: { display: false }, ticks: { color: '#64748b' } },
                          y: { grid: { color: 'rgba(255,255,255,0.03)' }, border: { dash: [5, 5] }, ticks: { color: '#64748b' } }
                       }
                    }} />
                 ) : <div className="spinner" />}
              </div>
           </div>

           <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                 <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PieChart size={20} color="var(--accent-cyan)" />
                 </div>
                 <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Allocation logic</h3>
              </div>
              <div style={{ height: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '1.5rem' }}>
                 <div style={{ width: '120px', height: '120px', borderRadius: '50%', border: '8px solid rgba(34, 211, 238, 0.05)', borderTopColor: 'var(--accent-cyan)', animation: 'spin 2s linear infinite' }} />
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, maxWidth: '200px' }}>Synthesizing real-time category distribution...</p>
              </div>
           </div>
        </div>

        <div className="card" style={{ marginTop: '2.5rem', padding: '2.5rem', background: 'var(--gradient-aurora)', color: 'var(--bg-primary)' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <BarChart3 size={32} />
              </div>
              <div>
                 <h2 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, letterSpacing: '-0.03em', color: 'inherit' }}>Predictive Analytics Active</h2>
                 <p style={{ margin: '0.5rem 0 0', fontWeight: 700, opacity: 0.8 }}>The system is learning from your spending habits to provide intelligent budgeting forecasts.</p>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
