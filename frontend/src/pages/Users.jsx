import React, { useEffect, useState } from 'react';
import { User as UserIcon, Shield, Trash2, Mail, ToggleLeft, ToggleRight, CheckCircle, XCircle, AlertCircle, Search, Filter, Info, TrendingUp, TrendingDown, Wallet, Clock, X, Edit3, Save, RotateCcw } from 'lucide-react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Food', 'Travel', 'Salary', 'Shopping', 'Healthcare', 'Entertainment', 'Utilities', 'Other'];
const initialTxForm = { amount: '', type: 'expense', category: 'Other', date: new Date().toISOString().split('T')[0], notes: '' };

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering state
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Detail Modal state
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // Editing Profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', role: '' });

  // Editing Transaction state
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionForm, setTransactionForm] = useState({ amount: '', category: '', notes: '', date: '', type: '' });

  // New Transaction form for the user
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTxForm, setNewTxForm] = useState(initialTxForm);
  const [submittingTx, setSubmittingTx] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter !== 'All') params.append('role', roleFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      
      const { data } = await api.get(`/users?${params.toString()}`);
      setUsers(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchUsers();
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [search, roleFilter, statusFilter]);

  const fetchUserDetails = async (user) => {
    try {
      setSelectedUser(user);
      setProfileForm({ name: user.name, email: user.email, role: user.role });
      setIsEditingProfile(false);
      setEditingTransaction(null);
      setShowModal(true);
      setDetailsLoading(true);
      const { data } = await api.get(`/users/${user._id}/details`);
      setUserDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load user details');
      setShowModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    if (e) e.preventDefault();
    try {
      await api.put(`/users/${selectedUser._id}`, profileForm);
      fetchUsers();
      // Update local modal state
      setSelectedUser({ ...selectedUser, ...profileForm });
      setIsEditingProfile(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleUpdateRole = async (id, newRole) => {
    try {
      await api.put(`/users/${id}`, { role: newRole });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await api.patch(`/users/${id}/toggle-status`);
      fetchUsers();
      // If modal is open for this user, refresh details
      if (selectedUser?._id === id) {
        const { data } = await api.get(`/users/${id}/details`);
        setUserDetails(data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
      if (selectedUser?._id === id) setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  // Transaction Actions
  const startEditTransaction = (tx) => {
    setEditingTransaction(tx._id);
    setTransactionForm({
      amount: tx.amount,
      category: tx.category,
      notes: tx.notes,
      date: new Date(tx.date).toISOString().split('T')[0],
      type: tx.type
    });
  };

  const handleUpdateTransaction = async (txId) => {
    try {
      await api.put(`/transactions/${txId}`, transactionForm);
      setEditingTransaction(null);
      // Refresh details to update summaries
      const { data } = await api.get(`/users/${selectedUser._id}/details`);
      setUserDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update transaction');
    }
  };

  const handleDeleteTransaction = async (txId) => {
    if (!window.confirm('Erase this financial record permanently?')) return;
    try {
      await api.delete(`/transactions/${txId}`);
      // Refresh details
      const { data } = await api.get(`/users/${selectedUser._id}/details`);
      setUserDetails(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete transaction');
    }
  };

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    setSubmittingTx(true);
    try {
      await api.post('/transactions', { ...newTxForm, userId: selectedUser._id });
      setNewTxForm(initialTxForm);
      setShowAddForm(false);
      // Refresh details to update summaries
      const { data } = await api.get(`/users/${selectedUser._id}/details`);
      setUserDetails(data.data);
      alert('Financial record added successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create record');
    } finally {
      setSubmittingTx(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Workforce <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Registry</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Audit and manage administrative privileges and security clearance levels.
            </p>
          </div>
        </div>

        {/* Filtering Bar */}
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

          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
            <input 
              type="text" 
              placeholder="Search by Identity..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.8rem', height: '42px', background: 'rgba(0,0,0,0.2)', fontSize: '0.85rem' }}
            />
          </div>

          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '150px', height: '42px', padding: '0 1rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)' }}
          >
            <option value="All">All Levels</option>
            <option value="Admin">Admin</option>
            <option value="Analyst">Analyst</option>
            <option value="Viewer">Viewer</option>
          </select>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '160px', height: '42px', padding: '0 1rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)' }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Operational</option>
            <option value="Inactive">Offline</option>
          </select>

          <button className="btn btn-ghost" onClick={() => { setSearch(''); setRoleFilter('All'); setStatusFilter('All'); }} style={{ marginLeft: 'auto', width: '42px', height: '42px', padding: 0, borderRadius: '10px', flexShrink: 0 }} title="Clear Filter Matrix">
             <RotateCcw size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error slide-up" style={{ marginBottom: '2rem' }}><AlertCircle size={18} /> {error}</div>}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem', gap: '1.5rem' }}>
            <div className="spinner" />
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scanning Biometric Database...</span>
          </div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Personnel Manifest</h3>
               <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{users.length} Matching Profiles</span>
            </div>
            <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Identity</th>
                    <th>Communications</th>
                    <th>Security Clearance</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Management</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="hover-row" style={{ cursor: 'pointer' }} onClick={() => fetchUserDetails(u)}>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <div className="sidebar-avatar" style={{ width: '36px', height: '36px', fontSize: '0.9rem', background: 'var(--gradient-aurora)' }}>
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                              {u.name}
                              {u._id === currentUser._id && <span style={{ marginLeft: '0.5rem', fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)', fontWeight: 800 }}>SELF</span>}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                           <Mail size={14} color="var(--accent-cyan)" />
                           {u.email}
                        </div>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select 
                          value={u.role}
                          onChange={(e) => handleUpdateRole(u._id, e.target.value)}
                          disabled={u._id === currentUser._id}
                          className={`role-select ${u.role.toLowerCase()}`}
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid var(--border)',
                            borderRadius: '20px',
                            padding: '0.3rem 0.8rem',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: 'white',
                            cursor: u._id === currentUser._id ? 'not-allowed' : 'pointer'
                          }}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Analyst">Analyst</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span className={`badge ${u.isActive ? 'badge-income' : 'badge-expense'}`} style={{ 
                            display: 'flex', alignItems: 'center', gap: '0.4rem' 
                          }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }} />
                            {u.isActive ? 'OPERATIONAL' : 'OFFLINE'}
                          </span>
                          <button 
                            className="btn-ghost"
                            onClick={() => handleToggleStatus(u._id)}
                            style={{ 
                              padding: '0.2rem', 
                              color: u.isActive ? 'var(--accent-green)' : 'var(--accent-red)', 
                              opacity: 0.8,
                              cursor: u._id === currentUser._id ? 'not-allowed' : 'pointer'
                            }}
                            disabled={u._id === currentUser._id}
                            title={u._id === currentUser._id ? 'Self-modification protected' : (u.isActive ? 'Suspend Access' : 'Restore Access')}
                          >
                            {u.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                          </button>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button 
                            className="btn-ghost"
                            onClick={() => fetchUserDetails(u)}
                            style={{ padding: '0.5rem', color: 'var(--accent-cyan)', background: 'rgba(34, 211, 238, 0.05)', borderRadius: '8px' }}
                          >
                            <Info size={16} />
                          </button>
                          {(currentUser.role === 'Admin' || currentUser.role === 'Analyst') && (
                            <button 
                              className="btn-ghost" 
                              style={{ 
                                padding: '0.5rem', 
                                color: 'var(--accent-red)', 
                                background: 'rgba(239, 68, 68, 0.05)', 
                                border: '1px solid rgba(239, 68, 68, 0.1)', 
                                borderRadius: '8px',
                                cursor: (u._id === currentUser._id) ? 'not-allowed' : 'pointer'
                              }} 
                              disabled={u._id === currentUser._id}
                              onClick={() => handleDelete(u._id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Details Modal */}
        {showModal && (
          <div className="modal-overlay fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}>
            <div className="card slide-up" style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>
              <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                   <div className="sidebar-avatar" style={{ width: '42px', height: '42px', background: 'var(--gradient-aurora)' }}>{selectedUser?.name.charAt(0)}</div>
                   {isEditingProfile ? (
                     <form onSubmit={handleUpdateProfile} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                       <input 
                         value={profileForm.name} 
                         onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                         style={{ height: '36px', width: '180px', fontSize: '0.9rem', background: 'rgba(0,0,0,0.2)' }}
                         placeholder="Identity Name"
                       />
                       <input 
                         value={profileForm.email} 
                         onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                         style={{ height: '36px', width: '220px', fontSize: '0.9rem', background: 'rgba(0,0,0,0.2)' }}
                         placeholder="Email Endpoint"
                       />
                       <select 
                         value={profileForm.role}
                         onChange={e => setProfileForm({ ...profileForm, role: e.target.value })}
                         style={{ height: '36px', width: '120px', fontSize: '0.9rem', background: 'rgba(0,0,0,0.2)' }}
                       >
                         <option value="Admin">Admin</option>
                         <option value="Analyst">Analyst</option>
                         <option value="Viewer">Viewer</option>
                       </select>
                       <button type="submit" className="btn btn-primary" style={{ padding: '0 1rem', height: '36px' }}><Save size={16} /></button>
                       <button type="button" className="btn-ghost" onClick={() => setIsEditingProfile(false)}><X size={20} /></button>
                     </form>
                   ) : (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>{selectedUser?.name}</h2>
                        <button className="btn-ghost" style={{ padding: '0.2rem', color: 'var(--accent-cyan)' }} onClick={() => setIsEditingProfile(true)}><Edit3 size={16} /></button>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{selectedUser?.email} • {selectedUser?.role}</span>
                    </div>
                   )}
                </div>
                <button className="btn-ghost" onClick={() => setShowModal(false)} style={{ padding: '0.5rem', color: 'var(--text-muted)' }}><X size={24} /></button>
              </div>

              <div style={{ overflowY: 'auto', padding: '2rem' }}>
                {detailsLoading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: '5rem', gap: '1rem' }}>
                    <div className="spinner" />
                    <span>Accessing Secure Files...</span>
                  </div>
                ) : userDetails && (
                  <>
                    {/* Summary Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(34, 211, 238, 0.03)', border: '1px solid rgba(34, 211, 238, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <Wallet color="var(--accent-cyan)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Financial Balance</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>${userDetails.summary.balance.toLocaleString()}</h3>
                      </div>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.03)', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <TrendingUp color="var(--accent-green)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Inflow</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--accent-green)' }}>+${userDetails.summary.totalIncome.toLocaleString()}</h3>
                      </div>
                      <div className="card" style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.03)', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                          <TrendingDown color="var(--accent-red)" size={20} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Outflow</span>
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--accent-red)' }}>-${userDetails.summary.totalExpenditure.toLocaleString()}</h3>
                      </div>
                    </div>

                    {/* Transactions List */}
                    <div className="card" style={{ padding: 0 }}>
                      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Clock size={18} color="var(--accent-cyan)" />
                          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800 }}>Audit History</h4>
                        </div>
                        <button 
                          className="btn btn-primary" 
                          style={{ height: '32px', fontSize: '0.75rem', padding: '0 1rem' }}
                          onClick={() => setShowAddForm(!showAddForm)}
                        >
                          {showAddForm ? 'Cancel Entry' : 'Record New Entry'}
                        </button>
                      </div>

                      {showAddForm && (
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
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
                              {submittingTx ? 'Recording...' : 'Authorize'}
                            </button>
                          </form>
                          <div style={{ marginTop: '1rem' }}>
                            <input 
                              placeholder="Optional intelligence notes for this entry..." 
                              value={newTxForm.notes} 
                              onChange={e => setNewTxForm({ ...newTxForm, notes: e.target.value })} 
                              style={{ width: '100%', height: '36px', background: 'rgba(0,0,0,0.1)', fontSize: '0.8rem' }} 
                            />
                          </div>
                        </div>
                      )}
                      <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                        <table style={{ width: '100%' }}>
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Category</th>
                              <th>Type</th>
                              <th>Value</th>
                              <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {userDetails.transactions.length > 0 ? userDetails.transactions.map(t => (
                              <tr key={t._id}>
                                {editingTransaction === t._id ? (
                                  <>
                                    <td>
                                      <input 
                                        type="date" 
                                        value={transactionForm.date} 
                                        onChange={e => setTransactionForm({ ...transactionForm, date: e.target.value })}
                                        style={{ height: '32px', fontSize: '0.8rem', width: '120px', background: 'rgba(0,0,0,0.2)' }}
                                      />
                                    </td>
                                    <td>
                                      <input 
                                        type="text" 
                                        value={transactionForm.category} 
                                        onChange={e => setTransactionForm({ ...transactionForm, category: e.target.value })}
                                        style={{ height: '32px', fontSize: '0.8rem', width: '120px', background: 'rgba(0,0,0,0.2)' }}
                                      />
                                    </td>
                                    <td>
                                      <select 
                                        value={transactionForm.type} 
                                        onChange={e => setTransactionForm({ ...transactionForm, type: e.target.value })}
                                        style={{ height: '32px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)' }}
                                      >
                                        <option value="income">Income</option>
                                        <option value="expense">Expense</option>
                                      </select>
                                    </td>
                                    <td>
                                      <input 
                                        type="number" 
                                        value={transactionForm.amount} 
                                        onChange={e => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                                        style={{ height: '32px', fontSize: '0.8rem', width: '100px', background: 'rgba(0,0,0,0.2)' }}
                                      />
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button className="btn-ghost" onClick={() => handleUpdateTransaction(t._id)} style={{ color: 'var(--accent-green)' }}><Save size={16} /></button>
                                        <button className="btn-ghost" onClick={() => setEditingTransaction(null)}><X size={16} /></button>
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
                                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button className="btn-ghost" onClick={() => startEditTransaction(t)} style={{ color: 'var(--accent-cyan)', padding: '0.3rem' }}><Edit3 size={14} /></button>
                                        <button className="btn-ghost" onClick={() => handleDeleteTransaction(t._id)} style={{ color: 'var(--accent-red)', padding: '0.3rem' }}><Trash2 size={14} /></button>
                                      </div>
                                    </td>
                                  </>
                                )}
                              </tr>
                            )) : (
                              <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No recorded transactions found for this identity.</td>
                              </tr>
                            )}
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

export default Users;
