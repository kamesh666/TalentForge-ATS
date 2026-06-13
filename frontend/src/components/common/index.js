import React from 'react';

// ─── Spinner ────────────────────────────────────────────
export function Spinner({ size = 40, color = '#667eea' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <div style={{
        width: size, height: size,
        border: `3px solid #e5e7eb`,
        borderTop: `3px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Badge ──────────────────────────────────────────────
export function StatusBadge({ status }) {
  const colors = {
    APPLIED:    { bg: '#dbeafe', text: '#1d4ed8' },
    REVIEWING:  { bg: '#fef9c3', text: '#854d0e' },
    SHORTLISTED:{ bg: '#dcfce7', text: '#15803d' },
    REJECTED:   { bg: '#fee2e2', text: '#b91c1c' },
    SELECTED:   { bg: '#f0fdf4', text: '#166534' },
  };
  const c = colors[status] || { bg: '#f3f4f6', text: '#374151' };
  return (
    <span style={{
      background: c.bg, color: c.text,
      padding: '3px 10px', borderRadius: 20,
      fontSize: 12, fontWeight: 700, letterSpacing: '0.3px',
    }}>
      {status}
    </span>
  );
}

// ─── Card ───────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 12,
      border: '1px solid #e5e7eb',
      boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
      padding: 24,
      ...style,
    }}>
      {children}
    </div>
  );
}

// ─── Button ─────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', onClick, disabled, type = 'button', style = {} }) {
  const variants = {
    primary: {
      background: 'linear-gradient(135deg, #667eea, #764ba2)',
      color: '#fff', border: 'none',
    },
    secondary: {
      background: '#f3f4f6', color: '#374151',
      border: '1px solid #d1d5db',
    },
    danger: {
      background: '#fee2e2', color: '#b91c1c',
      border: '1px solid #fca5a5',
    },
    success: {
      background: '#dcfce7', color: '#15803d',
      border: '1px solid #86efac',
    },
    outline: {
      background: 'transparent', color: '#667eea',
      border: '2px solid #667eea',
    },
  };
  const sizes = {
    sm: { padding: '5px 12px', fontSize: 12 },
    md: { padding: '9px 20px', fontSize: 14 },
    lg: { padding: '12px 28px', fontSize: 16 },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variants[variant],
        ...sizes[size],
        borderRadius: 8,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontWeight: 600,
        opacity: disabled ? 0.6 : 1,
        transition: 'all 0.2s',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ─── Input ──────────────────────────────────────────────
export function Input({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>}
      <input
        {...props}
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? '#f87171' : '#d1d5db'}`,
          borderRadius: 8,
          fontSize: 14,
          color: '#111827',
          background: '#fff',
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color 0.2s',
          ...props.style,
        }}
      />
      {error && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ─── Select ─────────────────────────────────────────────
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>}
      <select
        {...props}
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? '#f87171' : '#d1d5db'}`,
          borderRadius: 8,
          fontSize: 14,
          color: '#111827',
          background: '#fff',
          outline: 'none',
          boxSizing: 'border-box',
          cursor: 'pointer',
          ...props.style,
        }}
      >
        {children}
      </select>
      {error && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ─── Textarea ───────────────────────────────────────────
export function Textarea({ label, error, rows = 4, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>}
      <textarea
        rows={rows}
        {...props}
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? '#f87171' : '#d1d5db'}`,
          borderRadius: 8,
          fontSize: 14,
          color: '#111827',
          background: '#fff',
          outline: 'none',
          resize: 'vertical',
          boxSizing: 'border-box',
          fontFamily: 'inherit',
          ...props.style,
        }}
      />
      {error && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ color: '#111827', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
      {description && <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>{description}</p>}
      {action}
    </div>
  );
}

// ─── Page Header ─────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', margin: 0 }}>{title}</h1>
        {subtitle && <p style={{ color: '#6b7280', marginTop: 6, fontSize: 15 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
