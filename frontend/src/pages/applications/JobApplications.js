import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { applicationsAPI, jobsAPI } from '../../services/api';
import { Card, Spinner, Button, EmptyState, PageHeader, StatusBadge } from '../../components/common';
import toast from 'react-hot-toast';

const STATUSES = ['APPLIED', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'SELECTED'];

export default function JobApplications() {
  const { id: jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [jobRes, appsRes] = await Promise.all([
        jobsAPI.getById(jobId),
        applicationsAPI.getJobApplications(jobId),
      ]);
      setJob(jobRes.data.data);
      setApplications(appsRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [jobId]);

  const handleStatusChange = async (appId, status) => {
    setUpdatingId(appId);
    try {
      await applicationsAPI.updateStatus(appId, { status });
      toast.success(`Status updated to ${status}`);
      setApplications(prev =>
        prev.map(a => a.id === appId ? { ...a, status } : a)
      );
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusFilters = ['ALL', ...STATUSES];
  const filtered = filter === 'ALL' ? applications : applications.filter(a => a.status === filter);

  const counts = statusFilters.reduce((acc, s) => {
    acc[s] = s === 'ALL' ? applications.length : applications.filter(a => a.status === s).length;
    return acc;
  }, {});

  const statusColors = {
    APPLIED:    '#667eea',
    REVIEWING:  '#f59e0b',
    SHORTLISTED:'#10b981',
    REJECTED:   '#ef4444',
    SELECTED:   '#059669',
  };

  if (loading) return <Spinner />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <Link to="/my-jobs" style={styles.backLink}>← Back to My Jobs</Link>

        {job && (
          <PageHeader
            title={`Applications for "${job.title}"`}
            subtitle={`${job.location} · ${applications.length} total applicant${applications.length !== 1 ? 's' : ''}`}
          />
        )}

        {/* Stats row */}
        <div style={styles.statsRow}>
          {STATUSES.map(s => (
            <div key={s} style={{ ...styles.statChip, borderLeft: `3px solid ${statusColors[s]}` }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: statusColors[s] }}>{counts[s]}</span>
              <span style={styles.statLabel}>{s}</span>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={styles.tabs}>
          {statusFilters.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{ ...styles.tab, ...(filter === s ? styles.activeTab : {}) }}
            >
              {s} <span style={styles.countBadge}>{counts[s]}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="📭" title={`No ${filter === 'ALL' ? '' : filter.toLowerCase()} applications`} />
        ) : (
          <div style={styles.list}>
            {filtered.map(app => (
              <Card key={app.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div style={styles.candidateAvatar}>
                    {app.candidateName?.[0]?.toUpperCase()}
                  </div>
                  <div style={styles.candidateInfo}>
                    <h3 style={styles.candidateName}>{app.candidateName}</h3>
                    <a href={`mailto:${app.candidateEmail}`} style={styles.email}>{app.candidateEmail}</a>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                {app.coverLetter && (
                  <div style={styles.coverBox}>
                    <p style={styles.coverLabel}>Cover Letter</p>
                    <p style={styles.coverText}>{app.coverLetter}</p>
                  </div>
                )}

                {app.resumeUrl && (
                  <div style={styles.resumeBox}>
                    <a href={app.resumeUrl} target="_blank" rel="noreferrer" style={styles.resumeLink}>
                      📄 View Resume
                    </a>
                  </div>
                )}

                <div style={styles.cardFooter}>
                  <span style={styles.appliedDate}>
                    Applied: {app.appliedAt
                      ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                      : 'N/A'}
                  </span>

                  <div style={styles.statusButtons}>
                    <span style={styles.updateLabel}>Move to:</span>
                    {STATUSES.filter(s => s !== app.status).map(s => (
                      <button
                        key={s}
                        disabled={updatingId === app.id}
                        onClick={() => handleStatusChange(app.id, s)}
                        style={{
                          ...styles.statusBtn,
                          background: statusColors[s] + '18',
                          color: statusColors[s],
                          borderColor: statusColors[s] + '55',
                          opacity: updatingId === app.id ? 0.5 : 1,
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh', padding: '32px 16px' },
  container: { maxWidth: 900, margin: '0 auto' },
  backLink: { color: '#667eea', fontWeight: 600, fontSize: 14, textDecoration: 'none', display: 'block', marginBottom: 20 },
  statsRow: { display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' },
  statChip: {
    flex: 1, minWidth: 110, background: '#fff', borderRadius: 10,
    padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 3,
    border: '1px solid #e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  statLabel: { fontSize: 10, color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' },
  tabs: { display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' },
  tab: {
    padding: '7px 14px', borderRadius: 20, border: '1.5px solid #e5e7eb',
    background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600,
    color: '#6b7280', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
  },
  activeTab: { background: 'linear-gradient(135deg, #667eea, #764ba2)', color: '#fff', border: '1.5px solid transparent' },
  countBadge: { background: 'rgba(0,0,0,0.1)', borderRadius: 10, padding: '1px 6px', fontSize: 10 },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  card: { padding: '18px 22px' },
  cardTop: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 },
  candidateAvatar: {
    width: 46, height: 46, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 18,
  },
  candidateInfo: { flex: 1 },
  candidateName: { margin: '0 0 3px', fontSize: 16, fontWeight: 700, color: '#111827' },
  email: { fontSize: 13, color: '#667eea', textDecoration: 'none' },
  coverBox: { background: '#f9fafb', borderRadius: 8, padding: '10px 14px', marginBottom: 10, border: '1px solid #e5e7eb' },
  coverLabel: { margin: '0 0 4px', fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' },
  coverText: { margin: 0, fontSize: 13, color: '#374151', lineHeight: 1.6 },
  resumeBox: { marginBottom: 10 },
  resumeLink: { color: '#667eea', fontSize: 13, fontWeight: 600, textDecoration: 'none' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #f3f4f6', flexWrap: 'wrap', gap: 10 },
  appliedDate: { fontSize: 12, color: '#9ca3af' },
  statusButtons: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  updateLabel: { fontSize: 11, color: '#9ca3af', fontWeight: 600 },
  statusBtn: {
    padding: '4px 10px', borderRadius: 20, border: '1.5px solid',
    cursor: 'pointer', fontSize: 11, fontWeight: 700, transition: 'all 0.15s',
  },
};
