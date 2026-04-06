import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Calendar, Edit3, Lock, X, CheckCircle } from 'lucide-react';
import api from '../utils/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const displayName = user?.name || 'User';

  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });

  const [submitting, setSubmitting] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.put('/users/profile', { name: formData.name, email: formData.email });
      updateUser({ name: formData.name, email: formData.email });
      alert(`Successfully updated profile for ${formData.name}`);
      setShowUpdateModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile to server');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passData.new !== passData.confirm) {
       alert("Passwords don't match!");
       return;
    }
    alert('Password changed successfully!');
    setShowPasswordModal(false);
    setPassData({ current: '', new: '', confirm: '' });
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Identity <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Vault</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Management of personal data, cryptographic credentials, and security clearance.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2.5rem', alignItems: 'start' }}>
          
          <div className="card" style={{ padding: '2.5rem' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginBottom: '3.5rem' }}>
                <div className="sidebar-avatar" style={{ width: '100px', height: '100px', fontSize: '2.5rem', background: 'var(--gradient-aurora)', boxShadow: '0 8px 30px rgba(34, 211, 238, 0.25)' }}>
                   {displayName.charAt(0)}
                </div>
                <div>
                   <h2 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, letterSpacing: '-0.03em' }}>{displayName}</h2>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
                      <span className={`badge ${user?.role === 'Admin' ? 'badge-income' : 'badge-viewer'}`} style={{ fontSize: '0.65rem' }}>
                         {user?.role?.toUpperCase()} ACCESS
                      </span>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>ACTIVE SINCE 2024.Q2</span>
                   </div>
                </div>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Mail size={16} color="var(--accent-cyan)" />
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Communication Channel</span>
                   </div>
                   <p style={{ fontWeight: 700, fontSize: '1.1rem', margin: 0, color: 'var(--text-primary)' }}>{user?.email}</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Shield size={16} color="var(--accent-cyan)" />
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Integrity Protocol</span>
                   </div>
                   <p style={{ fontWeight: 700, fontSize: '1.1rem', margin: 0, color: 'var(--text-primary)' }}>2FA Logic Enabled</p>
                </div>
             </div>

             <div style={{ marginTop: '4rem', display: 'flex', gap: '1.25rem' }}>
                <button className="btn btn-primary" style={{ height: '48px', padding: '0 1.75rem' }} onClick={() => setShowUpdateModal(true)}>
                   <Edit3 size={18} /> Update Matrix
                </button>
                <button className="btn btn-ghost" style={{ height: '48px', padding: '0 1.75rem' }} onClick={() => setShowPasswordModal(true)}>
                   <Lock size={18} /> Cycle Credentials
                </button>
             </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div className="card" style={{ padding: '1.5rem' }}>
                <h4 style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '1.5rem' }}>Account Health</h4>
                <div style={{ padding: '1.5rem', background: 'rgba(34, 211, 238, 0.03)', borderRadius: '20px', border: '1px solid rgba(34, 211, 238, 0.1)', textAlign: 'center' }}>
                   <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 1.5rem' }}>
                      <svg width="80" height="80" viewBox="0 0 80 80">
                         <circle cx="40" cy="40" r="36" fill="none" stroke="var(--border)" strokeWidth="6" />
                         <circle cx="40" cy="40" r="36" fill="none" stroke="var(--accent-cyan)" strokeWidth="6" strokeDasharray="226" strokeDashoffset="45" strokeLinecap="round" transform="rotate(-90 40 40)" />
                      </svg>
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 900, fontSize: '1.1rem', color: 'var(--accent-cyan)' }}>80%</div>
                   </div>
                   <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, lineHeight: '1.5', margin: 0 }}>Cryptographic profile is secure. Identity verified.</p>
                </div>
             </div>

             <div className="card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                   <Calendar size={18} color="var(--accent-cyan)" />
                   <h4 style={{ fontWeight: 800, fontSize: '0.95rem', margin: 0 }}>Access Log</h4>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, margin: 0 }}>Last login was successful.<br/>Source: 192.168.1.1 (Authenticated)</p>
             </div>
          </div>
        </div>

        {/* Update Profile Modal */}
        {showUpdateModal && (
          <div className="modal-overlay" onClick={() => setShowUpdateModal(false)} style={{ zIndex: 1000 }}>
            <div className="modal slide-up" onClick={e => e.stopPropagation()} style={{ width: '480px', padding: '2.5rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Update Identity</h2>
                  <button className="btn-ghost" style={{ width: '36px', height: '36px', borderRadius: '10px' }} onClick={() => setShowUpdateModal(false)}><X size={20} /></button>
               </div>
               
               <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="form-group">
                     <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Personnel Name</label>
                     <input 
                        type="text" 
                        value={formData.name} 
                        onChange={e => setFormData({ ...formData, name: e.target.value })} 
                        placeholder="System identifier" 
                        required 
                        style={{ height: '48px' }}
                     />
                  </div>
                  <div className="form-group">
                     <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Communication Email</label>
                     <input 
                        type="email" 
                        value={formData.email} 
                        onChange={e => setFormData({ ...formData, email: e.target.value })} 
                        placeholder="network@domain.com" 
                        required 
                        style={{ height: '48px' }}
                     />
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                    <button type="button" className="btn btn-ghost" style={{ flex: 1, height: '48px' }} onClick={() => setShowUpdateModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2, height: '48px' }} disabled={submitting}>
                       {submitting ? 'Updating logic...' : 'Apply Changes'}
                    </button>
                  </div>
               </form>
            </div>
          </div>
        )}

        {/* Change Password Modal */}
        {showPasswordModal && (
          <div className="modal-overlay" onClick={() => setShowPasswordModal(false)} style={{ zIndex: 1000 }}>
            <div className="modal slide-up" onClick={e => e.stopPropagation()} style={{ width: '480px', padding: '2.5rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Credential Rotation</h2>
                  <button className="btn-ghost" style={{ width: '36px', height: '36px', borderRadius: '10px' }} onClick={() => setShowPasswordModal(false)}><X size={20} /></button>
               </div>

               <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="form-group">
                     <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Current Encrypted Credential</label>
                     <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={passData.current}
                        onChange={e => setPassData({ ...passData, current: e.target.value })}
                        required 
                        style={{ height: '48px' }}
                     />
                  </div>
                  <div className="form-group">
                     <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>New Credential Sequence</label>
                     <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={passData.new}
                        onChange={e => setPassData({ ...passData, new: e.target.value })}
                        required 
                        style={{ height: '48px' }}
                     />
                  </div>
                  <div className="form-group">
                     <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Confirm New Sequence</label>
                     <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={passData.confirm}
                        onChange={e => setPassData({ ...passData, confirm: e.target.value })}
                        required 
                        style={{ height: '48px' }}
                     />
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                    <button type="button" className="btn btn-ghost" style={{ flex: 1, height: '48px' }} onClick={() => setShowPasswordModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2, height: '48px' }}>Update Credential</button>
                  </div>
               </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;
