import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, BarChart3, Lock, Users, Sparkles } from 'lucide-react';

const Landing = () => {
  return (
    <div className="landing-container" style={{ background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative Aurora Background Elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(34, 211, 238, 0.08) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '0', right: '-5%', width: '35%', height: '35%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

      {/* Header / Navbar */}
      <nav className="landing-nav fade-in">
        <div className="logo-section">
          <div className="logo-icon" style={{ background: 'rgba(34, 211, 238, 0.1)', border: '1px solid rgba(34, 211, 238, 0.2)' }}>
            <Shield size={24} color="var(--accent-cyan)" />
          </div>
          <span className="logo-text" style={{ fontSize: '1.4rem', fontWeight: 800, background: 'white', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ZORVYN
          </span>
        </div>
        <div className="nav-links">
          <Link to="/login" className="nav-btn-link" style={{ fontWeight: 700 }}>Log In</Link>
          <Link to="/signup" className="nav-btn-primary" style={{ background: 'var(--gradient-aurora)', color: 'white', border: 'none', boxShadow: '0 4px 15px rgba(34, 211, 238, 0.3)' }}>
            Start Free
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="landing-hero" style={{ paddingTop: '5rem' }}>
        <div className="hero-content slide-up">
          <span className="hero-badge" style={{ background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)', border: '1px solid rgba(34, 211, 238, 0.3)', padding: '0.4rem 1.2rem', letterSpacing: '0.15em' }}>
            <Sparkles size={14} style={{ marginRight: '0.5rem', display: 'inline' }} /> 
            FINANCIAL INTELLIGENCE 2.0
          </span>
          <h1 style={{ fontSize: '4.2rem', lineHeight: 1, letterSpacing: '-0.05em', marginBottom: '1.5rem' }}>
            Revolutionizing <span style={{ background: 'var(--gradient-aurora)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Ledger Management</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
            The most secure, transparent, and collaborative platform for modern financial teams. 
            Real-time insights meets military-grade security.
          </p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link to="/signup" className="btn-hero-primary" style={{ background: 'var(--gradient-aurora)', padding: '1rem 2.5rem', fontSize: '1.05rem', boxShadow: '0 10px 30px rgba(34, 211, 238, 0.2)' }}>
              Get Started Now <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="btn-hero-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              Explore Features
            </Link>
          </div>
          
          <div className="hero-trust" style={{ marginTop: '5rem' }}>
            <p style={{ letterSpacing: '0.2em', opacity: 0.6 }}>TRUSTED BY GLOBAL LEADERS</p>
            <div className="trust-logos" style={{ opacity: 0.5, gap: '4rem' }}>
              <span style={{ fontWeight: 800 }}>Vertex</span>
              <span style={{ fontWeight: 800 }}>Nexus Equity</span>
              <span style={{ fontWeight: 800 }}>LedgerX</span>
              <span style={{ fontWeight: 800 }}>Global Capital</span>
            </div>
          </div>
        </div>

        <div className="hero-feature-grid slide-up" style={{ animationDelay: '0.2s', marginTop: '8rem', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          {[
            { icon: <BarChart3 size={28} />, title: 'Deep Analytics', desc: 'Powerful real-time visualization for every transaction and insight.', color: 'cyan' },
            { icon: <Lock size={28} />, title: 'Secure Vault', desc: 'Advanced role-based access control with full audit traceability.', color: 'blue' },
            { icon: <Users size={28} />, title: 'Team Sync', desc: 'Seamless communication between viewers and analysts globally.', color: 'green' }
          ].map((f, i) => (
            <div key={i} className="feature-card" style={{ padding: '2.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '24px' }}>
              <div className={`feature-icon ${f.color}`} style={{ width: '60px', height: '60px', borderRadius: '16px', background: `rgba(var(--accent-${f.color}-rgb), 0.1)`, color: f.color === 'cyan' ? 'var(--accent-cyan)' : f.color === 'blue' ? 'var(--accent-indigo)' : 'var(--accent-green)' }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '1.5rem 0 0.75rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="landing-footer" style={{ marginTop: '8rem', padding: '4rem 5%', borderTop: '1px solid var(--border)' }}>
        <p style={{ color: 'var(--text-muted)' }}>&copy; 2026 ZORVYN Finance. State-of-the-art secure ledgers.</p>
        <div className="footer-links">
          <Link to="/privacy" style={{ fontWeight: 600 }}>Privacy</Link>
          <Link to="/terms" style={{ fontWeight: 600 }}>Terms</Link>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
