import React, { useEffect, useState } from 'react';
import {
  Search, Filter, RotateCcw, TrendingUp, TrendingDown, Wallet,
  Clock, X, Edit3, Save, AlertCircle, Mail, User as UserIcon, Plus
} from 'lucide-react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Food', 'Travel', 'Salary', 'Shopping', 'Healthcare', 'Entertainment', 'Utilities', 'Other'];
const initialTxForm = {
  amount: '',
  type: 'expense',
  category: 'Other',
  date: new Date().toISOString().split('T')[0],
  notes: ''
};

const AccountHolders = () => {
  const { user: currentUser } = useAuth();

  // List state
  const [viewers, setViewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All'); // Admin-only filter

  // Modal state
  const [selectedViewer, setSelectedViewer] = useState(null);
  const [viewerDetails, setViewerDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Add transaction form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTxForm, setNewTxForm] = useState(initialTxForm);
  const [submittingTx, setSubmittingTx] = useState(false);

  // Edit transaction
  const [editingTx, setEditingTx] = useState(null);
  const [editTxForm, setEditTxForm] = useState({ amount: '', category: '', notes: '', date: '', type: '' });

  const fetchViewers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      // Analysts only see Viewers; Admins see Viewers + Analysts
      if (currentUser?.role !== 'Admin') {
        params.append('role', 'Viewer');
      }
      if (search) params.append('search', search);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      const { data } = await api.get(`/users?${params.toString()}`);

      // Admin: filter out Admins so only Viewers & Analysts remain
      const all = data.data || [];
      let filtered = currentUser?.role === 'Admin'
        ? all.filter(u => u.role === 'Viewer' || u.role === 'Analyst')
        : all;

      // Apply role sub-filter (Admin only)
      if (currentUser?.role === 'Admin' && roleFilter !== 'All') {
        filtered = filtered.filter(u => u.role === roleFilter);
      }

      setViewers(filtered);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load account holders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(fetchViewers, 400);
    return () => clearTimeout(delay);
  }, [search, statusFilter, roleFilter]);

  const openModal = async (viewer) => {
    setSelectedViewer(viewer);
    setShowModal(true);
    setDetailsLoading(true);
    setViewerDetails(null);
    setShowAddForm(false);
    setEditingTx(null);
    try {
      const { data } = await api.get(`/users/${viewer._id}/details`);
      setViewerDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load account details');
      setShowModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    setSubmittingTx(true);
    try {
      await api.post('/transactions', { ...newTxForm, userId: selectedViewer._id });
      setNewTxForm(initialTxForm);
      setShowAddForm(false);
      const { data } = await api.get(`/users/${selectedViewer._id}/details`);
      setViewerDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record entry');
    } finally {
      setSubmittingTx(false);
    }
  };

  const startEditTx = (tx) => {
    setEditingTx(tx._id);
    setEditTxForm({
      amount: tx.amount,
      category: tx.category,
      notes: tx.notes,
      date: new Date(tx.date).toISOString().split('T')[0],
      type: tx.type
    });
  };

  const handleUpdateTransaction = async (txId) => {
    try {
      await api.put(`/transactions/${txId}`, editTxForm);
      setEditingTx(null);
      const { data } = await api.get(`/users/${selectedViewer._id}/details`);
      setViewerDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update entry');
    }
  };

  // Admin-only: toggle account operational status
  const handleToggleStatus = async () => {
    try {
      await api.patch(`/users/${selectedViewer._id}/toggle-status`);
      // Refresh both the viewer list and modal details
      const updatedUser = { ...selectedViewer, isActive: !selectedViewer.isActive };
      setSelectedViewer(updatedUser);
      setViewers(prev => prev.map(v => v._id === selectedViewer._id ? updatedUser : v));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  // Admin-only: permanently delete account
  const handleDeleteAccount = async () => {
    if (!window.confirm(`Permanently delete "${selectedViewer?.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${selectedViewer._id}`);
      setShowModal(false);
      setViewers(prev => prev.filter(v => v._id !== selectedViewer._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete account');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Account <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Holders</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Manage account holder profiles and financial records.
            </p>
          </div>
        </div>

        {/* Filter Bar */}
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
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>Filter Holders</span>
          </div>

          <div style={{ height: '24px', width: '1px', background: 'var(--border)', flexShrink: 0 }} />

          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.8rem', height: '42px', background: 'rgba(0,0,0,0.2)', fontSize: '0.85rem' }}
            />
          </div>

          {/* Role filter — Admin only */}
          {currentUser?.role === 'Admin' && (
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ width: 'auto', minWidth: '150px', height: '42px', padding: '0 1rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)' }}
            >
              <option value="All">All Roles</option>
              <option value="Viewer">Viewers Only</option>
              <option value="Analyst">Analysts Only</option>
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '160px', height: '42px', padding: '0 1rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)' }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Operational</option>
            <option value="Inactive">Offline</option>
          </select>

          <button
            className="btn btn-ghost"
            onClick={() => { setSearch(''); setStatusFilter('All'); setRoleFilter('All'); }}
            style={{ marginLeft: 'auto', width: '42px', height: '42px', padding: 0, borderRadius: '10px', flexShrink: 0 }}
            title="Clear Filters"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error slide-up" style={{ marginBottom: '2rem' }}><AlertCircle size={18} /> {error}</div>}

        {/* Holders Table */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem', gap: '1.5rem' }}>
            <div className="spinner" />
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Loading Account Holders...</span>
          </div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Account Registry</h3>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{viewers.length} Holders</span>
            </div>
            <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Account Holder</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {viewers.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>No account holders found.</td>
                    </tr>
                  ) : viewers.map(v => (
                    <tr key={v._id} className="hover-row" style={{ cursor: 'pointer' }} onClick={() => openModal(v)}>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <div className="sidebar-avatar" style={{ width: '36px', height: '36px', fontSize: '0.9rem', background: v.role === 'Analyst' ? 'linear-gradient(135deg, #7c3aed, #4f46e5)' : 'var(--gradient-aurora)' }}>
                            {v.name?.charAt(0) || 'V'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                              {v.name || 'Viewer'}
                            </div>
                            <span className={`badge badge-${v.role.toLowerCase()}`} style={{ fontSize: '0.6rem', marginTop: '0.2rem' }}>{v.role.toUpperCase()}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Mail size={14} color="var(--accent-cyan)" />
                          {v.email}
                        </div>
                      </td>
                      <td>
                        <span style={{
                          fontSize: '0.7rem', padding: '0.25rem 0.75rem', fontWeight: 800, borderRadius: '100px',
                          background: v.isActive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                          color: v.isActive ? 'var(--accent-green)' : 'var(--accent-red)',
                          border: v.isActive ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(239,68,68,0.2)'
                        }}>
                          {v.isActive ? 'OPERATIONAL' : 'OFFLINE'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', padding: '1.25rem 1.5rem' }}>
                        <button
                          className="btn-ghost"
                          onClick={(e) => { e.stopPropagation(); openModal(v); }}
                          style={{ padding: '0.5rem 1rem', color: 'var(--accent-cyan)', background: 'rgba(34, 211, 238, 0.05)', borderRadius: '8px', border: '1px solid rgba(34,211,238,0.1)', fontSize: '0.8rem', fontWeight: 700 }}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {showModal && (
          <div className="modal-overlay fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}>
            <div className="card slide-up" style={{ width: '100%', maxWidth: '920px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>

              {/* Modal Header */}
              <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="sidebar-avatar" style={{ width: '42px', height: '42px', background: selectedViewer?.role === 'Analyst' ? 'linear-gradient(135deg, #7c3aed, #4f46e5)' : 'var(--gradient-aurora)' }}>
                    {selectedViewer?.name?.charAt(0) || 'V'}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>
                      {selectedViewer?.name || 'Viewer'}
                    </h2>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {selectedViewer?.email} • <span className={`badge badge-${selectedViewer?.role?.toLowerCase()}`} style={{ fontSize: '0.6rem', verticalAlign: 'middle' }}>{selectedViewer?.role}</span>
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {/* Admin-only account controls */}
                  {currentUser?.role === 'Admin' && (
                    <>
                      <button
                        onClick={handleToggleStatus}
                        style={{
                          padding: '0.4rem 1rem',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          borderRadius: '8px',
                          border: `1px solid ${selectedViewer?.isActive ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
                          background: selectedViewer?.isActive ? 'rgba(239,68,68,0.07)' : 'rgba(16,185,129,0.07)',
                          color: selectedViewer?.isActive ? 'var(--accent-red)' : 'var(--accent-green)',
                          cursor: 'pointer'
                        }}
                        title={selectedViewer?.isActive ? 'Set Offline' : 'Set Operational'}
                      >
                        {selectedViewer?.isActive ? '⏸ Set Offline' : '▶ Set Operational'}
                      </button>
                      <button
                        onClick={handleDeleteAccount}
                        style={{
                          padding: '0.4rem 1rem',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          borderRadius: '8px',
                          border: '1px solid rgba(239,68,68,0.3)',
                          background: 'rgba(239,68,68,0.07)',
                          color: 'var(--accent-red)',
                          cursor: 'pointer'
                        }}
                        title="Delete Account"
                      >
                        🗑 Delete Account
                      </button>
                    </>
                  )}
                  <button className="btn-ghost" onClick={() => setShowModal(false)} style={{ padding: '0.5rem', color: 'var(--text-muted)' }}><X size={24} /></button>
                </div>
              </div>

              {/* Modal Body */}
              <div style={{ overflowY: 'auto', padding: '2rem' }}>
                {detailsLoading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem', gap: '1rem' }}>
                    <div className="spinner" />
                    <span>Loading financial profile...</span>
                  </div>
                ) : viewerDetails && (
                  <>
                    {/* Financial Summary Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(34, 211, 238, 0.03)', border: '1px solid rgba(34, 211, 238, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <Wallet color="var(--accent-cyan)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Net Balance</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>
                          ${viewerDetails.summary.balance.toLocaleString()}
                        </h3>
                      </div>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.03)', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <TrendingUp color="var(--accent-green)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Inflow</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--accent-green)' }}>
                          +${viewerDetails.summary.totalIncome.toLocaleString()}
                        </h3>
                      </div>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.03)', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <TrendingDown color="var(--accent-red)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Outflow</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--accent-red)' }}>
                          -${viewerDetails.summary.totalExpenditure.toLocaleString()}
                        </h3>
                      </div>
                    </div>

                    {/* Transaction History */}
                    <div className="card" style={{ padding: 0 }}>
                      {/* Card Header */}
                      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Clock size={18} color="var(--accent-cyan)" />
                          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800 }}>Transaction History</h4>
                        </div>
                        <button
                          className="btn btn-primary"
                          style={{ height: '32px', fontSize: '0.75rem', padding: '0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                          onClick={() => { setShowAddForm(!showAddForm); setEditingTx(null); }}
                        >
                          <Plus size={14} />
                          {showAddForm ? 'Cancel' : 'Record New Entry'}
                        </button>
                      </div>

                      {/* Add Transaction Form */}
                      {showAddForm && (
                        <div style={{ padding: '1.5rem', background: 'rgba(34,211,238,0.02)', borderBottom: '1px solid var(--border)' }}>
                          <form onSubmit={handleCreateTransaction} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'block' }}>DATE</label>
                              <input type="date" value={newTxForm.date} onChange={e => setNewTxForm({ ...newTxForm, date: e.target.value })} style={{ height: '36px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }} required />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'block' }}>CATEGORY</label>
                              <select value={newTxForm.category} onChange={e => setNewTxForm({ ...newTxForm, category: e.target.value })} style={{ height: '36px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }}>
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'block' }}>FLOW</label>
                              <select value={newTxForm.type} onChange={e => setNewTxForm({ ...newTxForm, type: e.target.value })} style={{ height: '36px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }}>
                                <option value="income">Inflow (Income)</option>
                                <option value="expense">Outflow (Expense)</option>
                              </select>
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'block' }}>AMOUNT ($)</label>
                              <input type="number" min="0.01" step="0.01" placeholder="0.00" value={newTxForm.amount} onChange={e => setNewTxForm({ ...newTxForm, amount: e.target.value })} style={{ height: '36px', fontSize: '0.8rem', fontWeight: 800, background: 'rgba(0,0,0,0.2)' }} required />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ height: '36px', padding: '0 1.5rem' }} disabled={submittingTx}>
                              {submittingTx ? '...' : 'Save'}
                            </button>
                          </form>
                          <div style={{ marginTop: '0.75rem' }}>
                            <input placeholder="Notes (optional)..." value={newTxForm.notes} onChange={e => setNewTxForm({ ...newTxForm, notes: e.target.value })} style={{ width: '100%', height: '36px', background: 'rgba(0,0,0,0.1)', fontSize: '0.8rem' }} />
                          </div>
                        </div>
                      )}

                      {/* Table */}
                      <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                        <table style={{ width: '100%' }}>
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Category</th>
                              <th>Type</th>
                              <th>Amount</th>
                              <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {viewerDetails.transactions.length === 0 ? (
                              <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No transactions recorded for this account.</td></tr>
                            ) : viewerDetails.transactions.map(t => (
                              <tr key={t._id}>
                                {editingTx === t._id ? (
                                  <>
                                    <td><input type="date" value={editTxForm.date} onChange={e => setEditTxForm({ ...editTxForm, date: e.target.value })} style={{ height: '32px', fontSize: '0.8rem', width: '130px', background: 'rgba(0,0,0,0.2)' }} /></td>
                                    <td>
                                      <select value={editTxForm.category} onChange={e => setEditTxForm({ ...editTxForm, category: e.target.value })} style={{ height: '32px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }}>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                      </select>
                                    </td>
                                    <td>
                                      <select value={editTxForm.type} onChange={e => setEditTxForm({ ...editTxForm, type: e.target.value })} style={{ height: '32px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }}>
                                        <option value="income">Income</option>
                                        <option value="expense">Expense</option>
                                      </select>
                                    </td>
                                    <td><input type="number" value={editTxForm.amount} onChange={e => setEditTxForm({ ...editTxForm, amount: e.target.value })} style={{ height: '32px', fontSize: '0.8rem', width: '100px', background: 'rgba(0,0,0,0.2)' }} /></td>
                                    <td style={{ textAlign: 'right' }}>
                                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button className="btn-ghost" onClick={() => handleUpdateTransaction(t._id)} style={{ color: 'var(--accent-green)' }}><Save size={16} /></button>
                                        <button className="btn-ghost" onClick={() => setEditingTx(null)}><X size={16} /></button>
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(t.date).toLocaleDateString()}</td>
                                    <td><span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.category}</span></td>
                                    <td>
                                      <span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.7rem' }}>
                                        {t.type.toUpperCase()}
                                      </span>
                                    </td>
                                    <td style={{ fontWeight: 800, color: t.type === 'income' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      <button className="btn-ghost" onClick={() => startEditTx(t)} style={{ color: 'var(--accent-cyan)', padding: '0.3rem' }}>
                                        <Edit3 size={14} />
                                      </button>
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AccountHolders;
