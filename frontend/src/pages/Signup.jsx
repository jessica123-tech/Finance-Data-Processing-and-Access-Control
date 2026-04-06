import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Shield, CheckCircle2, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import api from '../utils/api';

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Viewer'
  });

  const [step, setStep] = useState('register'); // 'register' | 'approval'
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', formData);
      if (data.requiresApproval) {
        setStep('approval');
        setSuccess('Your account approval OTP has been sent to the admin’s inbox. Please contact the administrator to obtain the OTP.');
      } else {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyApproval = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-signup-otp', {
        email: formData.email,
        otp
      });
      setSuccess('Account approved! You can now log in.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
      {/* Dynamic Aurora Orbs */}
      <div className="login-bg-orb orb1" style={{ background: 'var(--accent-cyan)', opacity: 0.12, width: '600px', height: '600px', top: '-200px', left: '-200px' }} />
      <div className="login-bg-orb orb2" style={{ background: 'var(--accent-indigo)', opacity: 0.1, width: '500px', height: '500px', bottom: '-150px', right: '-150px' }} />

      <div className="login-card" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border)', backdropFilter: 'blur(30px)', width: '100%', maxWidth: '480px', padding: '3rem' }}>
        <div className="login-logo" style={{ marginBottom: '1.5rem' }}>
          <div className="login-logo-icon" style={{ background: 'var(--gradient-aurora)', width: '52px', height: '52px', borderRadius: '14px', boxShadow: '0 8px 20px rgba(34, 211, 238, 0.2)' }}>
            <Shield size={28} color="white" />
          </div>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '0.5rem', background: 'white', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Join the Network
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2.5rem' }}>
          {step === 'register' ? 'Register your secure financial identity' : 'Verification Sequence Required'}
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertCircle size={18} />
            {error}
          </div>
        )}
        
        {success && (
          <div className="alert alert-success" style={{ marginBottom: '1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {step === 'register' ? (
          <form className="login-form" onSubmit={handleRegister} style={{ gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="name" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Full Identity</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Operative Name"
                  value={formData.name}
                  onChange={handleChange}
                  style={{ paddingLeft: '3rem', height: '52px', background: 'rgba(0,0,0,0.3) !important' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Email Endpoint</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="operative@zorvyn.com"
                  value={formData.email}
                  onChange={handleChange}
                  style={{ paddingLeft: '3rem', height: '52px', background: 'rgba(0,0,0,0.3) !important' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Security Key</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ paddingLeft: '3rem', paddingRight: '3rem', height: '52px', background: 'rgba(0,0,0,0.3) !important' }}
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

            <div className="form-group">
              <label htmlFor="role" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Access Level</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                style={{ height: '52px', background: 'rgba(0,0,0,0.3) !important' }}
              >
                <option value="Admin">Admin (Master Access)</option>
                <option value="Viewer">Viewer (Read-only)</option>
                <option value="Analyst">Analyst (Approval Required)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary login-btn" disabled={loading} style={{ height: '54px', fontSize: '1rem', marginTop: '1rem' }}>
              {loading ? 'Initializing...' : 'Confirm Registration'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Already registered? <Link to="/login" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: '700' }}>Authorize Here</Link>
            </div>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleVerifyApproval} style={{ gap: '1.5rem' }}>
            <div className="otp-info" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--accent-red)', padding: '1.25rem', borderRadius: '14px', fontSize: '0.85rem' }}>
              🔐 <strong>Awaiting Approval:</strong> Analyst accounts require high-level clearance. Enter the activation code provided by your administrator.
            </div>
            <div className="form-group">
              <label htmlFor="otp-input" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Activation Code</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-cyan)', opacity: 0.7 }} />
                <input
                  id="otp-input"
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  style={{ paddingLeft: '3rem', height: '54px', letterSpacing: '0.5em', fontSize: '1.2rem', fontWeight: 800, textAlign: 'center' }}
                  maxLength={6}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary login-btn" disabled={loading} style={{ height: '54px', fontSize: '1rem' }}>
              {loading ? 'Activating...' : 'Finalize Activation'}
            </button>
            <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', height: '54px' }} onClick={() => setStep('register')}>
              Back to Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Signup;
