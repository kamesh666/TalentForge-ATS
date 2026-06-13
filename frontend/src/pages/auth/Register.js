import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import toast from 'react-hot-toast';
import { Input, Select, Button } from '../../components/common';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CANDIDATE' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (!form.role) e.role = 'Select a role';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Please login.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.logo}>⚡</span>
          <h1 style={styles.title}>Join TalentForge</h1>
          <p style={styles.subtitle}>Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            error={errors.name}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            error={errors.email}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            error={errors.password}
          />
          <Select
            label="I am a..."
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
            error={errors.role}
          >
            <option value="CANDIDATE">Job Seeker (Candidate)</option>
            <option value="RECRUITER">Recruiter / Hiring Manager</option>
          </Select>

          {/* Role info cards */}
          <div style={styles.roleCards}>
            <div style={{ ...styles.roleCard, ...(form.role === 'CANDIDATE' ? styles.activeRole : {}) }}
                 onClick={() => setForm({ ...form, role: 'CANDIDATE' })}>
              <span style={styles.roleIcon}>👤</span>
              <div>
                <p style={styles.roleLabel}>Candidate</p>
                <p style={styles.roleDesc}>Browse & apply to jobs</p>
              </div>
            </div>
            <div style={{ ...styles.roleCard, ...(form.role === 'RECRUITER' ? styles.activeRole : {}) }}
                 onClick={() => setForm({ ...form, role: 'RECRUITER' })}>
              <span style={styles.roleIcon}>🏢</span>
              <div>
                <p style={styles.roleLabel}>Recruiter</p>
                <p style={styles.roleDesc}>Post & manage jobs</p>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading} style={{ width: '100%', marginTop: 8 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: '40px 36px',
    width: '100%',
    maxWidth: 440,
    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
    border: '1px solid #e5e7eb',
  },
  header: { textAlign: 'center', marginBottom: 28 },
  logo: { fontSize: 40, display: 'block', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 800, color: '#111827', margin: '0 0 6px' },
  subtitle: { color: '#6b7280', fontSize: 14, margin: 0 },
  roleCards: { display: 'flex', gap: 12, marginBottom: 16 },
  roleCard: {
    flex: 1, display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 14px', borderRadius: 10, cursor: 'pointer',
    border: '2px solid #e5e7eb', transition: 'all 0.2s',
  },
  activeRole: { border: '2px solid #667eea', background: '#f0f4ff' },
  roleIcon: { fontSize: 22 },
  roleLabel: { margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' },
  roleDesc: { margin: 0, fontSize: 11, color: '#6b7280' },
  footer: { textAlign: 'center', marginTop: 24, fontSize: 14, color: '#6b7280' },
  link: { color: '#667eea', fontWeight: 600, textDecoration: 'none' },
};
