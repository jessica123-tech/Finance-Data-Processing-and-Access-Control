import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Filter, X, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import ExportButton from '../components/ExportButton';

const CATEGORIES = ['Food', 'Travel', 'Salary', 'Shopping', 'Healthcare', 'Entertainment', 'Utilities', 'Other'];
const initialForm = { amount: '', type: 'expense', category: 'Food', date: '', notes: '' };

const Transactions = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const isAnalyst = user?.role === 'Analyst';
  const isViewer = user?.role === 'Viewer';
  const canWrite = isAdmin || isAnalyst;
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  // Filters
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterType) params.type = filterType;
      if (filterCategory) params.category = filterCategory;
      if (filterStart) params.startDate = filterStart;
      if (filterEnd) params.endDate = filterEnd;
      
      const { data } = await api.get('/transactions', { params });
      setTransactions(data.data || []);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load transactions. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchTransactions(); 
  }, [filterType, filterCategory, filterStart, filterEnd]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/transactions', form);
      setShowModal(false);
      setForm(initialForm);
      fetchTransactions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/transactions/${id}/approve`);
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed');
    }
  };

  const clearFilters = () => {
    setFilterType(''); setFilterCategory(''); setFilterStart(''); setFilterEnd('');
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Financial <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Ledger</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              {isViewer ? 'Read-only access to encrypted financial records.' : 'Administrative control over global transaction entries.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <ExportButton />
            {canWrite && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)} style={{ height: '48px', padding: '0 1.5rem' }}>
                <Plus size={18} /> New Entry
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="card" style={{ 
          padding: '1.25rem 1.5rem', 
          marginBottom: '2.5rem', 
          display: 'flex', 
          gap: '1.25rem', 
          alignItems: 'center', 
          flexWrap: 'nowrap', 
          background: 'rgba(255,255,255,0.02)', 
          border: '1px solid var(--border)',
          overflowX: 'auto',
          scrollbarWidth: 'none'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Filter size={18} color="var(--accent-cyan)" />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>Filter Registry</span>
          </div>

          <div style={{ height: '24px', width: '1px', background: 'var(--border)', margin: '0 0.25rem', flexShrink: 0 }} />

          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ width: 'auto', minWidth: '130px', height: '42px', padding: '0 1rem', fontSize: '0.85rem' }}>
            <option value="">All Flows</option>
            <option value="income">Inflow</option>
            <option value="expense">Outflow</option>
          </select>

          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ width: 'auto', minWidth: '150px', height: '42px', padding: '0 1rem', fontSize: '0.85rem' }}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
             <input type="date" value={filterStart} onChange={e => setFilterStart(e.target.value)} style={{ width: '150px', height: '42px', padding: '0 0.75rem', fontSize: '0.85rem' }} />
             <span style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.65rem', opacity: 0.8 }}>TO</span>
             <input type="date" value={filterEnd} onChange={e => setFilterEnd(e.target.value)} style={{ width: '160px', height: '42px', padding: '0 0.75rem', fontSize: '0.85rem' }} />
          </div>

          <button className="btn btn-ghost" onClick={clearFilters} style={{ marginLeft: 'auto', width: '42px', height: '42px', padding: 0, borderRadius: '10px', flexShrink: 0 }} title="Clear Filter Matrix">
             <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error slide-up" style={{ marginBottom: '2rem' }}><AlertCircle size={18} /> {error}</div>}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem', gap: '1.5rem' }}>
            <div className="spinner" />
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Synchronizing Ledger...</span>
          </div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Active Records</h3>
               <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{transactions.length} Entries Found</span>
            </div>
            <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Execution Date</th>
                    <th>Category</th>
                    <th>Flow Type</th>
                    <th>Amount</th>
                    <th>Intelligence Notes</th>
                    <th>Integrity Status</th>
                    {!isViewer && <th>Recorded By</th>}
                    {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr><td colSpan={isAdmin ? 8 : (isViewer ? 6 : 7)} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>The ledger sequence is empty for this criteria.</td></tr>
                  ) : transactions.map(t => (
                    <tr key={t._id}>
                      <td style={{ fontWeight: 600 }}>{new Date(t.date).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 700 }}>{t.category}</td>
                      <td>
                         <span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.65rem' }}>
                           {(t.type || 'unknown').toUpperCase()}
                         </span>
                      </td>
                      <td style={{ fontWeight: 800, color: t.type === 'income' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                        {t.type === 'income' ? '+' : '-'} ₹{t.amount?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', opacity: 0.8, maxWidth: '180px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.notes}>
                         {t.notes || '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                           <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: (t.status?.toLowerCase() === 'approved' || t.status?.toLowerCase() === 'completed') ? 'var(--accent-green)' : 'var(--accent-orange)' }} />
                           <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: (t.status?.toLowerCase() === 'approved' || t.status?.toLowerCase() === 'completed') ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                              {t.status || 'pending'}
                           </span>
                        </div>
                      </td>
                      {!isViewer && (
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                             <div className="sidebar-avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem', background: 'var(--gradient-aurora)', color: 'white' }}>
                                {(t.createdBy?.name || 'System Origin').charAt(0)}
                             </div>
                             <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>{t.createdBy?.name || 'System Origin'}</span>
                          </div>
                        </td>
                      )}
                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            {t.status === 'pending' && (
                              <button className="btn-ghost" style={{ padding: '0.5rem', color: 'var(--accent-green)', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.1)' }} onClick={() => handleApprove(t._id)} title="Approve Entry">
                                <CheckCircle size={16} />
                              </button>
                            )}
                            <button className="btn-ghost" style={{ padding: '0.5rem', color: 'var(--accent-red)', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.1)' }} onClick={() => handleDelete(t._id)} title="Erase Record">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add Transaction Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)} style={{ zIndex: 1000 }}>
            <div className="modal slide-up" onClick={e => e.stopPropagation()} style={{ width: '480px', padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>New Financial Entry</h2>
                <button className="btn-ghost" style={{ width: '36px', height: '36px', borderRadius: '10px', padding: 0 }} onClick={() => setShowModal(false)}><X size={20} /></button>
              </div>

              {formError && <div className="alert alert-error slide-up" style={{ marginBottom: '1.5rem' }}><AlertCircle size={18} /> {formError}</div>}

              <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="form-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Transaction Amount (₹)</label>
                  <input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })} required style={{ height: '52px', fontSize: '1.1rem', fontWeight: 800 }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                  <div className="form-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Flow Type</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ height: '48px' }}>
                      <option value="income">Inflow</option>
                      <option value="expense">Outflow</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Classification</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ height: '48px' }}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Execution Date</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required style={{ height: '48px' }} />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Intelligence Notes</label>
                  <textarea rows={3} placeholder="Describe the nature of this transaction..." value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })} style={{ padding: '1rem', lineHeight: '1.6' }} />
                </div>

                <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                  <button type="button" className="btn btn-ghost" style={{ flex: 1, height: '48px' }} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2, height: '48px' }} disabled={submitting}>
                    {submitting ? 'Recording sequence...' : 'Authorize Transaction'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Transactions;
