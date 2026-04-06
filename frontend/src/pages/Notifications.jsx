import React from 'react';
import Sidebar from '../components/Sidebar';
import { Bell, Info, CheckCircle, AlertTriangle } from 'lucide-react';

const Notifications = () => {
  const dummyNotifications = [
    { id: 1, type: 'info', message: 'Welcome to your new Fintech dashboard!', date: '2 hours ago', icon: <Info size={16} color="var(--accent-blue)" /> },
    { id: 2, type: 'success', message: 'Your last support query has been resolved.', date: 'Yesterday', icon: <CheckCircle size={16} color="var(--accent-green)" /> },
    { id: 3, type: 'warning', message: 'New login detected from a new IP Address.', date: '2 days ago', icon: <AlertTriangle size={16} color="var(--accent-red)" /> },
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.05em' }}>
              Signal <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Interrupts</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: 500 }}>
              Real-time administrative broadcasts and security authentication signals.
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {dummyNotifications.map(n => (
            <div key={n.id} className="card slide-up" style={{ padding: '1.5rem 2rem', display: 'flex', gap: '2rem', alignItems: 'center', borderLeft: `4px solid ${n.type === 'success' ? 'var(--accent-green)' : n.type === 'warning' ? 'var(--accent-orange)' : 'var(--accent-cyan)'}` }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {React.cloneElement(n.icon, { size: 20, color: n.type === 'success' ? 'var(--accent-green)' : n.type === 'warning' ? 'var(--accent-orange)' : 'var(--accent-cyan)' })}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: '1rem', margin: '0 0 0.4rem', color: 'var(--text-primary)' }}>{n.message}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{n.date}</span>
                  <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 800, cursor: 'pointer', letterSpacing: '0.05em' }}>ACKNOWLEDGE</span>
                </div>
              </div>
            </div>
          ))}
          
          {dummyNotifications.length === 0 && (
            <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Bell size={64} style={{ opacity: 0.1, marginBottom: '1.5rem' }} />
              <p style={{ fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.85rem' }}>No active transmissions found in the buffer.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Notifications;
