import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Shield, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.data);
      navigate('/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('Could not connect to the security matrix. Please ensure the backend is running and your IP is whitelisted in MongoDB Atlas.');
      } else {
        setError(err.response.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
      {/* Dynamic Aurora Orbs */}
      <div className="login-bg-orb orb1" style={{ background: 'var(--accent-cyan)', opacity: 0.12, width: '600px', height: '600px', top: '-200px', left: '-200px' }} />
      <div className="login-bg-orb orb2" style={{ background: 'var(--accent-indigo)', opacity: 0.1, width: '500px', height: '500px', bottom: '-150px', right: '-150px' }} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: '440px', zIndex: 20, padding: '1rem' }}>
        {/* Evaluation Credentials Notice */}
        <div style={{ 
          background: 'rgba(34, 211, 238, 0.05)', 
          border: '1px solid rgba(34, 211, 238, 0.2)', 
          borderRadius: '16px', 
          padding: '1rem 1.5rem', 
          marginBottom: '1rem',
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
        }}>
          <div style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '4px', 
            height: '100%', 
            background: 'var(--gradient-aurora)' 
          }} />
          <div style={{ 
            fontSize: '0.7rem', 
            fontWeight: 800, 
            textTransform: 'uppercase', 
            letterSpacing: '0.1em', 
            color: 'var(--accent-cyan)',
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Shield size={12} /> Evaluation Credentials
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white', fontFamily: 'monospace' }}>kajal@jat.com</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pass:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white', fontFamily: 'monospace' }}>pass123</span>
            </div>
          </div>
        </div>

        <div className="login-card" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border)', backdropFilter: 'blur(30px)', width: '100%', padding: '3rem', margin: 0 }}>
          <div className="login-logo" style={{ marginBottom: '1.5rem' }}>
            <div className="login-logo-icon" style={{ background: 'var(--gradient-aurora)', width: '52px', height: '52px', borderRadius: '14px', boxShadow: '0 8px 20px rgba(34, 211, 238, 0.2)' }}>
              <Shield size={28} color="white" />
            </div>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '0.5rem', background: 'white', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ZORVYN
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Sign in to the secure matrix
          </p>

        {error && <div className="alert alert-error" style={{ marginBottom: '1.5rem', borderRadius: '12px' }}>{error}</div>}

        <form className="login-form" onSubmit={handleLogin} style={{ gap: '1.5rem' }}>
          <div className="form-group">
            <label htmlFor="email" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Email Secure ID</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
              <input
                id="email"
                type="email"
                placeholder="kajal@jat.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft: '3rem', height: '54px', background: 'rgba(0,0,0,0.3) !important' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft: '3rem', paddingRight: '3rem', height: '54px', background: 'rgba(0,0,0,0.3) !important' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-cyan)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0,
                  opacity: 0.7
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button id="login-submit-btn" type="submit" className="btn btn-primary login-btn" disabled={loading} style={{ height: '54px', fontSize: '1rem' }}>
            {loading ? 'Authorizing...' : 'Access Portal'}
          </button>
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            New operative? <Link to="/signup" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: '700' }}>Request Account</Link>
          </div>
        </form>
      </div>
    </div>
  </div>
  );
};

export default Login;
