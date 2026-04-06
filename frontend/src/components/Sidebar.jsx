import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, ShieldCheck, Bell, User, HelpCircle, Settings, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isViewer = user?.role === 'Viewer';
  const displayName = user?.name || 'User';
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <ShieldCheck size={22} color="white" />
        </div>
        <h2>ZORVYN</h2>
      </div>

      <div className="sidebar-nav-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        {isViewer && (
          <>
            <NavLink to="/profile" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <User size={18} />
              Profile Update
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <Settings size={18} />
              Settings
            </NavLink>
            <NavLink to="/support" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <HelpCircle size={18} />
              Helpline
            </NavLink>
          </>
        )}

        {!isViewer && (
          <>
            <NavLink to="/transactions" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <Users size={18} />
              Transactions
            </NavLink>
            <NavLink to="/account-holders" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <Briefcase size={18} />
              Account Holders
            </NavLink>
            <NavLink to="/support" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <HelpCircle size={18} />
              Helpline
            </NavLink>
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={handleLogout} title="Click to logout">
          <div className="sidebar-avatar" style={{ background: 'var(--gradient-aurora)', boxShadow: '0 4px 12px rgba(34, 211, 238, 0.2)' }}>
            {initials}
          </div>
          <div className="sidebar-user-info">
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#f8fafc' }}>{displayName}</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.1rem' }}>
              <span className={`badge badge-${user?.role?.toLowerCase()}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem' }}>
                {user?.role}
              </span>
            </div>
          </div>
          <LogOut size={16} style={{ marginLeft: 'auto', opacity: 0.4, color: 'var(--accent-red)' }} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
