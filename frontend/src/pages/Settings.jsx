import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, Bell, Moon, Shield, Eye, Trash2, X, CreditCard, Activity, AlertTriangle } from 'lucide-react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [autoPay, setAutoPay] = useState(false);
  const [lightMode, setLightMode] = useState(() => localStorage.getItem('theme') === 'light');
  const [showSessionsModal, setShowSessionsModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [logins, setLogins] = useState([]);
  const [loading, setLoading] = useState(true);

  const getDeviceName = (ua, ip) => {
    // Check for localhost IPs first (handles old records without userAgent too)
    if (ip === '::1' || ip === '127.0.0.1' || !ip) {
      if (!ua) return 'Windows PC';
      const os = /Windows/i.test(ua) ? 'Windows PC' : 
                /Mac/i.test(ua) ? 'Macintosh' : 
                /Linux/i.test(ua) ? 'Linux System' : 'Windows PC';
      const browser = /Chrome/i.test(ua) && !/Edge|OPR/i.test(ua) ? 'Chrome' : 
                     /Firefox/i.test(ua) ? 'Firefox' : 
                     /Safari/i.test(ua) && !/Chrome/i.test(ua) ? 'Safari' : 
                     /Edge|Edg/i.test(ua) ? 'MS Edge' : 'Chrome';
      return `${browser} on ${os}`;
    }

    if (!ua) return 'Windows PC';

    const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua);
    const os = /Windows/i.test(ua) ? 'Windows PC' : 
              /Mac/i.test(ua) ? 'Macintosh' : 
              /Linux/i.test(ua) ? 'Linux System' : 
              /Android/i.test(ua) ? 'Android Device' : 
              /iPhone|iPad/i.test(ua) ? 'iOS Device' : 'Windows PC';
              
    const browser = /Chrome/i.test(ua) && !/Edge|OPR/i.test(ua) ? 'Chrome' : 
                   /Firefox/i.test(ua) ? 'Firefox' : 
                   /Safari/i.test(ua) && !/Chrome/i.test(ua) ? 'Safari' : 
                   /Edge|Edg/i.test(ua) ? 'MS Edge' : 'Chrome';
                   
    return `${browser} on ${os}${isMobile ? ' (Mobile)' : ''}`;
  };

  useEffect(() => {
    if (lightMode) {
      document.body.classList.add('light-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    }
  }, [lightMode]);

  const fetchLogins = async () => {
    try {
      const response = await api.get('/logins/my-logins');
      setLogins(response.data.data);
    } catch (err) {
      console.error('Failed to fetch login activity');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogins();
  }, []);

  const handleLogoutAll = async () => {
    if (!window.confirm('This will invalidate all current sessions. You will be logged out of this device as well. Continue?')) return;
    
    try {
      await api.post('/auth/logout-all');
      alert('Successfully logged out of all devices');
      logout();
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Logout failed');
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      await api.delete(`/logins/${id}`);
      setLogins(logins.filter(l => l._id !== id));
    } catch (err) {
      alert('Failed to revoke session');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/users/me');
      alert('Your account has been successfully deleted/deactivated.');
      logout();
      navigate('/signup');
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              System <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Configuration</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Adjust interface parameters, security protocols, and session persistence.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
            <div className="card" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                 <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SettingsIcon size={22} color="var(--accent-cyan)" />
                 </div>
                 <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Interface & Logic</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
                  {/* Auto Pay */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                       <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CreditCard size={20} color="var(--accent-cyan)" /></div>
                       <div>
                          <p style={{ fontWeight: 750, fontSize: '1rem', margin: '0 0 0.25rem' }}>Auto Pay</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Automatically settle ledger balances and clearing.</p>
                       </div>
                    </div>
                    <label className="switch">
                       <input type="checkbox" checked={autoPay} onChange={() => setAutoPay(!autoPay)} />
                       <span className="slider"></span>
                    </label>
                 </div>

                 {/* Push Notifications */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                       <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={20} color="var(--accent-cyan)" /></div>
                       <div>
                          <p style={{ fontWeight: 750, fontSize: '1rem', margin: '0 0 0.25rem' }}>Push Notifications</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Receive real-time system alerts and updates.</p>
                       </div>
                    </div>
                    <label className="switch">
                       <input type="checkbox" checked={notifications} onChange={() => setNotifications(!notifications)} />
                       <span className="slider"></span>
                    </label>
                 </div>

                 {/* Email Alerts */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                       <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shield size={20} color="var(--accent-cyan)" /></div>
                       <div>
                          <p style={{ fontWeight: 750, fontSize: '1rem', margin: '0 0 0.25rem' }}>Email Alerts</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Critical security and transaction emails.</p>
                       </div>
                    </div>
                    <label className="switch">
                       <input type="checkbox" defaultChecked />
                       <span className="slider"></span>
                    </label>
                 </div>

                 {/* System Theme */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                       <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Moon size={20} color="var(--accent-cyan)" /></div>
                       <div>
                          <p style={{ fontWeight: 750, fontSize: '1rem', margin: '0 0 0.25rem' }}>System Theme</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Toggle between light and premium dark modes.</p>
                       </div>
                    </div>
                    <label className="switch">
                       <input type="checkbox" checked={!lightMode} onChange={() => setLightMode(!lightMode)} />
                       <span className="slider"></span>
                    </label>
                 </div>
              </div>
           </div>

           <div className="card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <Activity size={22} color="var(--accent-cyan)" />
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Login Activity</h3>
                 </div>
                 <span className="badge badge-viewer" style={{ fontSize: '0.6rem' }}>ENCRYPTED</span>
              </div>
              
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                 {loading ? (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Synchronizing vault activity...</p>
                 ) : logins.length === 0 ? (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No recent activity records found.</p>
                 ) : logins.slice(0, 3).map((login, idx) => (
                    <div key={login._id} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '18px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                       <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(34, 211, 238, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Eye size={14} color="var(--accent-cyan)" />
                       </div>
                       <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                             <p style={{ fontWeight: 800, fontSize: '0.85rem', margin: 0 }}>{getDeviceName(login.userAgent, login.ipAddress)}</p>
                             {idx === 0 && <span style={{ fontSize: '0.55rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)', fontWeight: 800 }}>LIVE</span>}
                          </div>
                          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, margin: '2px 0 0' }}>{new Date(login.loginTime).toLocaleString()}</p>
                       </div>
                    </div>
                 ))}
                 <button onClick={() => setShowSessionsModal(true)} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer', textAlign: 'left', padding: '0.5rem 0' }}>View full authentication history →</button>
              </div>

              <button 
                className="btn btn-primary" 
                style={{ width: '100%', height: '54px', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid var(--border)', boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}
                onClick={handleLogoutAll}
              >
                Logout All Devices
              </button>
           </div>
        </div>

        {/* Danger Zone */}
        <div className="card" style={{ padding: '2.5rem', marginTop: '2.5rem', border: '1px solid rgba(239, 68, 68, 0.15)', background: 'rgba(239, 68, 68, 0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertTriangle size={24} color="var(--accent-red)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--accent-red)' }}>Danger Zone</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '0.2rem' }}>Immediately revoke all access and deactivate your personnel profile.</p>
              </div>
            </div>
            <button 
              className="btn" 
              style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0 2rem', height: '48px', fontWeight: 800 }}
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete Account
            </button>
          </div>
        </div>

        {/* Manage Sessions Modal */}
        {showSessionsModal && (
          <div className="modal-overlay" onClick={() => setShowSessionsModal(false)} style={{ zIndex: 1000 }}>
            <div className="modal slide-up" onClick={e => e.stopPropagation()} style={{ width: '520px', padding: '2.5rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Authentication Nodes</h2>
                  <button className="btn-ghost" style={{ width: '36px', height: '36px', borderRadius: '10px' }} onClick={() => setShowSessionsModal(false)}><X size={20} /></button>
               </div>
               
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '400px', overflowY: 'auto' }}>
                {logins.map((login, idx) => (
                  <div key={login._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', borderRadius: '20px', border: '1px solid var(--border)', background: idx === 0 ? 'rgba(34, 211, 238, 0.05)' : 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                       <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(34, 211, 238, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Eye size={18} color="var(--accent-cyan)" />
                       </div>
                       <div>
                          <p style={{ fontWeight: 800, fontSize: '0.95rem', margin: '0 0 0.2rem' }}>{getDeviceName(login.userAgent, login.ipAddress)}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date(login.loginTime).toLocaleString()} {idx === 0 && <span style={{ marginLeft: '0.5rem', fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)', fontWeight: 800 }}>ACTIVE</span>}</p>
                       </div>
                    </div>
                    {idx !== 0 && (
                      <button className="btn-ghost" onClick={() => handleDeleteSession(login._id)} style={{ padding: '0.5rem', color: 'var(--accent-red)', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Delete Account Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)} style={{ zIndex: 1000 }}>
            <div className="modal slide-up" onClick={e => e.stopPropagation()} style={{ width: '440px', padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <AlertTriangle size={32} color="var(--accent-red)" />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1rem' }}>Deactivate Account?</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                This is a critical operation. You will lose access to all financial dynamic charts and ledgers immediately. This action is recorded in the audit trail.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-ghost" style={{ flex: 1, height: '48px' }} onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                <button className="btn" style={{ flex: 1, height: '48px', background: 'var(--accent-red)', color: 'white', fontWeight: 800 }} onClick={handleDeleteAccount}>Proceed with Deletion</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Settings;
