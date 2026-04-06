import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TopHeader = () => {
  const { user } = useAuth();
  const isViewer = user?.role === 'Viewer';
  const displayName = user?.name || 'User';

  return (
    <header className="top-header">
      <div className="search-container">
        <Search size={18} color="var(--text-muted)" />
        <input type="text" placeholder="Search transactions, analytics..." />
      </div>

      <div className="header-actions">
        <div style={{ marginRight: '1rem', textAlign: 'right' }}>
           <p style={{ fontWeight: 700, fontSize: '1rem' }}>Welcome, {displayName.split(' ')[0]} 👋</p>
           <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Viewer Account</p>
        </div>
        
        <button className="icon-btn" title="Notifications">
          <Bell size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--gradient-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
