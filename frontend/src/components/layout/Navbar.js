import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';

export default function Navbar() {
  const { user, logout, isRecruiter, isCandidate } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Brand */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>⚡</span>
          <span>TalentForge</span>
        </Link>

        {/* Desktop Links */}
        <div style={styles.links}>
          <Link to="/jobs" style={styles.link}>Browse Jobs</Link>

          {user && isRecruiter && (
            <>
              <Link to="/jobs/new" style={styles.link}>Post Job</Link>
              <Link to="/my-jobs" style={styles.link}>My Jobs</Link>
            </>
          )}

          {user && isCandidate && (
            <Link to="/my-applications" style={styles.link}>My Applications</Link>
          )}

          {user ? (
            <div style={styles.userSection}>
              <Link to="/dashboard" style={styles.userBadge}>
                <span style={styles.avatar}>{user.name?.[0]?.toUpperCase()}</span>
                <span style={styles.userName}>{user.name}</span>
                <span style={styles.roleBadge}>{user.role}</span>
              </Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </div>
          ) : (
            <div style={styles.authLinks}>
              <Link to="/login" style={styles.loginBtn}>Login</Link>
              <Link to="/register" style={styles.registerBtn}>Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '0 24px',
    boxShadow: '0 2px 20px rgba(0,0,0,0.3)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#fff',
    textDecoration: 'none',
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: '-0.5px',
  },
  brandIcon: { fontSize: 24 },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  link: {
    color: 'rgba(255,255,255,0.85)',
    textDecoration: 'none',
    padding: '6px 14px',
    borderRadius: 6,
    fontSize: 14,
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginLeft: 16,
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textDecoration: 'none',
    padding: '6px 12px',
    borderRadius: 8,
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.15)',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
  },
  userName: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
  },
  roleBadge: {
    background: 'rgba(102,126,234,0.4)',
    color: '#a78bfa',
    fontSize: 10,
    padding: '2px 7px',
    borderRadius: 10,
    fontWeight: 600,
    letterSpacing: '0.5px',
  },
  logoutBtn: {
    background: 'rgba(239,68,68,0.15)',
    color: '#fca5a5',
    border: '1px solid rgba(239,68,68,0.3)',
    padding: '7px 16px',
    borderRadius: 7,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  authLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginLeft: 16,
  },
  loginBtn: {
    color: 'rgba(255,255,255,0.85)',
    textDecoration: 'none',
    padding: '7px 18px',
    borderRadius: 7,
    fontSize: 14,
    fontWeight: 600,
    border: '1px solid rgba(255,255,255,0.25)',
    transition: 'all 0.2s',
  },
  registerBtn: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    textDecoration: 'none',
    padding: '7px 18px',
    borderRadius: 7,
    fontSize: 14,
    fontWeight: 600,
    transition: 'all 0.2s',
  },
};
