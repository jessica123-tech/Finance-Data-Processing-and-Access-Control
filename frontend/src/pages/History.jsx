import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import TopHeader from '../components/TopHeader';
import { History as HistoryIcon, Clock, Calendar } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ExportButton from '../components/ExportButton';

const History = () => {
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

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Temporal <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Archives</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Historical ledger snapshots, monthly fiscal closures, and audit trails.
            </p>
          </div>
          <ExportButton />
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Fiscal Records</h3>
             <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Audit-Ready Database</span>
          </div>
          
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Temporal Marker</th>
                  <th>Total Influx</th>
                  <th>Total Outflux</th>
                  <th>Net Yield</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                 <tr style={{ background: 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Calendar size={16} color="var(--accent-cyan)" />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>APRIL 2024</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>+₹{summary?.totalIncome?.toLocaleString() || '0'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-orange)' }}>-₹{summary?.totalExpenses?.toLocaleString() || '0'}</td>
                    <td style={{ fontWeight: 800, fontSize: '1rem' }}>+₹{(summary?.totalIncome - summary?.totalExpenses)?.toLocaleString() || '0'}</td>
                    <td style={{ textAlign: 'right' }}><button className="btn-ghost" style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>DECODE DATA</button></td>
                 </tr>
                 <tr style={{ opacity: 0.4 }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                         <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                           <Clock size={16} color="var(--text-muted)" />
                         </div>
                         <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>MARCH 2024</span>
                      </div>
                    </td>
                    <td colSpan={4} style={{ textAlign: 'center', fontStyle: 'italic', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>NO CRYPTOGRAPHIC ARCHIVE FOR THIS PERIOD</td>
                 </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default History;
