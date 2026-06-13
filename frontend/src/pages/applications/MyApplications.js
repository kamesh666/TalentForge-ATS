import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../../services/api';
import { Card, Spinner, Button, EmptyState, PageHeader, StatusBadge } from '../../components/common';
import toast from 'react-hot-toast';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchApplications = () => {
    setLoading(true);
    applicationsAPI.getMyApplications()
      .then(res => setApplications(res.data.data || []))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await applicationsAPI.withdraw(id);
      toast.success('Application withdrawn');
      fetchApplications();
    } catch {
      toast.error('Failed to withdraw');
    }
  };

  const statuses = ['ALL', 'APPLIED', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'SELECTED'];
  const filtered = filter === 'ALL' ? applications : applications.filter(a => a.status === filter);

  const counts = statuses.reduce((acc, s) => {
    acc[s] = s === 'ALL' ? applications.length : applications.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <PageHeader
          title="My Applications"
          subtitle={`Tracking ${applications.length} application${applications.length !== 1 ? 's' : ''}`}
        />

        {/* Status filter tabs */}
        <div style={styles.tabs}>
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{ ...styles.tab, ...(filter === s ? styles.activeTab : {}) }}
            >
              {s} {counts[s] > 0 && <span style={styles.count}>{counts[s]}</span>}
            </button>
          ))}
        </div>

        {loading ? <Spinner /> : filtered.length === 0 ? (
          <EmptyState
            icon="📭"
            title={filter === 'ALL' ? "No applications yet" : `No ${filter.toLowerCase()} applications`}
            description={filter === 'ALL' ? "Start applying to jobs that match your skills" : ""}
            action={filter === 'ALL' && <Link to="/jobs"><Button>Browse Jobs</Button></Link>}
          />
        ) : (
          <div style={styles.list}>
            {filtered.map(app => (
              <Card key={app.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <div style={styles.jobIcon}>
                    {app.jobTitle?.[0]?.toUpperCase()}
                  </div>
                  <div style={styles.jobInfo}>
                    <h3 style={styles.jobTitle}>{app.jobTitle}</h3>
                    <p style={styles.jobLocation}>📍 {app.jobLocation}</p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                {app.coverLetter && (
                  <div style={styles.coverLetterBox}>
                    <p style={styles.coverLetterLabel}>Cover Letter</p>
                    <p style={styles.coverLetterText}>
                      {app.coverLetter.length > 150
                        ? app.coverLetter.substring(0, 150) + '...'
                        : app.coverLetter}
                    </p>
                  </div>
                )}

                <div style={styles.cardFooter}>
                  <span style={styles.appliedDate}>
                    Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                  </span>
                  <div style={styles.cardActions}>
                    <Link to={`/jobs/${app.jobId}`}>
                      <Button variant="outline" size="sm">View Job</Button>
                    </Link>
                    {app.status === 'APPLIED' && (
                      <Button variant="danger" size="sm" onClick={() => handleWithdraw(app.id)}>
                        Withdraw
                      </Button>
                    )}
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
  container: { maxWidth: 800, margin: '0 auto' },
  tabs: { display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' },
  tab: {
    padding: '8px 16px', borderRadius: 20, border: '1.5px solid #e5e7eb',
    background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600,
    color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6,
    transition: 'all 0.2s',
  },
  activeTab: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', border: '1.5px solid transparent',
  },
  count: {
    background: 'rgba(255,255,255,0.25)', borderRadius: 10,
    padding: '1px 7px', fontSize: 11,
  },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  card: { padding: '18px 22px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 },
  jobIcon: {
    width: 44, height: 44, borderRadius: 10, flexShrink: 0,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 18,
  },
  jobInfo: { flex: 1 },
  jobTitle: { margin: '0 0 3px', fontSize: 16, fontWeight: 700, color: '#111827' },
  jobLocation: { margin: 0, fontSize: 13, color: '#6b7280' },
  coverLetterBox: {
    background: '#f9fafb', borderRadius: 8, padding: '10px 14px',
    marginBottom: 12, border: '1px solid #e5e7eb',
  },
  coverLetterLabel: { margin: '0 0 4px', fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' },
  coverLetterText: { margin: 0, fontSize: 13, color: '#374151', lineHeight: 1.6 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #f3f4f6' },
  appliedDate: { fontSize: 12, color: '#9ca3af' },
  cardActions: { display: 'flex', gap: 8 },
};
