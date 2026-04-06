import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { LifeBuoy, Send, MessageSquare, CheckCircle, Clock, Trash2, XCircle, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Support = () => {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [newQuery, setNewQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const isViewer = user?.role === 'Viewer';

  const fetchQueries = async () => {
    try {
      const { data } = await api.get(isViewer ? '/queries/my' : '/queries');
      setQueries(data.data);
    } catch (err) {
      console.error('Failed to fetch queries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newQuery.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/queries', { message: newQuery });
      setNewQuery('');
      fetchQueries();
    } catch (err) {
      alert('Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      await api.delete(`/queries/${id}`);
      setQueries(prev => prev.filter(q => q._id !== id));
    } catch (err) {
      alert('Failed to delete inquiry');
    }
  };

  const handleRespond = async (id) => {
    const response = window.prompt('Enter your response:');
    if (!response) return;
    try {
      await api.patch(`/queries/${id}/respond`, { response });
      fetchQueries();
    } catch (err) {
      alert('Failed to respond');
    }
  };

  // Admin only: approve (resolve) a query
  const handleApprove = async (id) => {
    try {
      await api.patch(`/queries/${id}/respond`, { response: 'Approved' });
      fetchQueries();
    } catch (err) {
      alert('Failed to approve inquiry');
    }
  };

  // Admin only: not approve (reject) a query
  const handleNotApprove = async (id) => {
    try {
      await api.patch(`/queries/${id}/respond`, { response: 'Not Approved' });
      fetchQueries();
    } catch (err) {
      alert('Failed to reject inquiry');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Financial <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Concierge</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Direct access to our senior financial analysts and account managers.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', alignItems: 'stretch' }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {isViewer ? (
              <div className="card" style={{ padding: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MessageSquare size={24} color="var(--accent-cyan)" />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Initialize Support Sequence</h3>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="form-group">
                    <textarea
                      placeholder="Transmission details (describe your inquiry)..."
                      value={newQuery}
                      onChange={(e) => setNewQuery(e.target.value)}
                      required
                      style={{ minHeight: '200px', padding: '1.5rem', fontSize: '1rem', lineHeight: '1.6' }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={submitting} className="btn btn-primary" style={{ height: '52px', padding: '0 2.5rem', fontSize: '1rem' }}>
                      {submitting ? 'Transmitting...' : 'Send Inquiry'} <Send size={18} style={{ marginLeft: '0.5rem' }} />
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="card" style={{ padding: 0 }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Global Support Queue</h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{queries.length} Pending Inquiries</span>
                </div>
                <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Identity</th>
                        <th>Transmission</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {queries.map(q => (
                        <tr key={q._id}>
                          <td style={{ fontWeight: 700 }}>{q.user?.name || q.userName}</td>
                          <td style={{ maxWidth: '300px', fontSize: '0.9rem', color: 'var(--text-secondary)' }} className="truncate" title={q.message}>{q.message}</td>
                          <td>
                            <span className={`badge ${q.status === 'resolved' ? 'badge-income' : 'badge-expense'}`} style={{ fontSize: '0.65rem' }}>
                              {q.status?.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                              {user?.role === 'Admin' ? (
                                q.status === 'pending' ? (
                                  <>
                                    <button
                                      className="btn-ghost"
                                      title="Approve"
                                      style={{ padding: '0.5rem', color: 'var(--accent-green)', background: 'rgba(16,185,129,0.07)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)', cursor: 'pointer' }}
                                      onClick={() => handleApprove(q._id)}
                                    >
                                      <CheckCircle size={16} />
                                    </button>
                                    <button
                                      className="btn-ghost"
                                      title="Not Approve"
                                      style={{ padding: '0.5rem', color: 'var(--accent-red)', background: 'rgba(239,68,68,0.07)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer' }}
                                      onClick={() => handleNotApprove(q._id)}
                                    >
                                      <XCircle size={16} />
                                    </button>
                                  </>
                                ) : (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, padding: '0.4rem 0.6rem' }}>Reviewed</span>
                                )
                              ) : (
                                <>
                                  {q.status === 'pending' && user?.role === 'Analyst' && (
                                    <button className="btn-ghost" style={{ padding: '0.5rem', color: 'var(--accent-cyan)', background: 'rgba(34, 211, 238, 0.05)', borderRadius: '8px', border: '1px solid rgba(34, 211, 238, 0.1)' }} onClick={() => handleRespond(q._id)} title="Dispatch Response">
                                      <MessageSquare size={16} />
                                    </button>
                                  )}
                                </>
                              )}
                              {(user?.role === 'Admin' || (user?.role === 'Viewer' && (q.user?._id === user?._id || q.user === user?._id))) && (
                                <button className="btn-ghost" style={{ padding: '0.5rem', color: 'var(--accent-red)', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.1)' }} onClick={() => handleDelete(q._id)} title="Erase Record">
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {queries.length === 0 && (
                        <tr><td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>The support queue is currently clear.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel / Recent Inquiries */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%', minWidth: 0 }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Clock size={14} color="var(--accent-cyan)" />
                <h4 style={{ fontWeight: 800, fontSize: '0.9rem', margin: 0, letterSpacing: '-0.01em' }}>Recent Interactions</h4>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
                {queries.slice(0, 6).map(q => (
                  <div key={q._id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: q.status === 'resolved' ? 'var(--accent-green)' : 'var(--accent-orange)', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', color: q.status === 'resolved' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>{q.status}</span>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date(q.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', lineHeight: '1.5', margin: '0 0 0.6rem', color: 'var(--text-primary)', fontWeight: 500, wordBreak: 'break-word' }}>{q.message}</p>
                  {q.response && (
                    <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(34, 211, 238, 0.05)', borderRadius: '8px', border: '1px solid rgba(34, 211, 238, 0.1)', marginBottom: '0.4rem' }}>
                      <p style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', margin: 0, fontWeight: 600, wordBreak: 'break-word', lineHeight: 1.5 }}>
                        <b style={{ color: 'white', marginRight: '0.3rem', fontWeight: 800 }}>RES:</b>
                        {user?.role === 'Admin' && q.respondedBy?.name && (
                          <span style={{ color: 'var(--accent-indigo)', fontSize: '0.65rem', marginRight: '0.4rem', textTransform: 'uppercase' }}>[{q.respondedBy.name.split(' ')[0]}]</span>
                        )}
                        {q.response}
                      </p>
                    </div>
                  )}
                  {/* Viewers can delete their own, Admin can delete any. Analysts cannot delete. */}
                  {(user?.role === 'Admin' || (user?.role === 'Viewer' && (q.user?._id === user?._id || q.user === user?._id))) && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn-ghost" style={{ padding: '0.15rem', color: 'var(--accent-red)', opacity: 0.4 }} onClick={() => handleDelete(q._id)} title="Delete Sequence"><Trash2 size={10} /></button>
                    </div>
                  )}
                </div>
                ))}
                {queries.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.7rem', padding: '0.75rem 0' }}>No transmissions.</p>}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Support;
