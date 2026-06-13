import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { jobsAPI, applicationsAPI } from '../../services/api';
import { Card, Spinner, Button } from '../../components/common';

export default function Dashboard() {
  const { user, isRecruiter, isCandidate } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        if (isRecruiter) {
          const [jobsRes, allJobsRes] = await Promise.all([
            jobsAPI.getMyJobs(),
            jobsAPI.getAll(),
          ]);
          const myJobs = jobsRes.data.data || [];
          setStats({
            totalJobs: myJobs.length,
            activeJobs: myJobs.filter(j => j.active).length,
            totalApplications: myJobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0),
            recentJobs: myJobs.slice(0, 5),
          });
        } else if (isCandidate) {
          const [appsRes, jobsRes] = await Promise.all([
            applicationsAPI.getMyApplications(),
            jobsAPI.getAll(),
          ]);
          const apps = appsRes.data.data || [];
          setStats({
            totalApplications: apps.length,
            shortlisted: apps.filter(a => a.status === 'SHORTLISTED').length,
            selected: apps.filter(a => a.status === 'SELECTED').length,
            rejected: apps.filter(a => a.status === 'REJECTED').length,
            recentApplications: apps.slice(0, 5),
            availableJobs: (jobsRes.data.data || []).length,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [isRecruiter, isCandidate]);

  if (loading) return <Spinner />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Welcome Header */}
        <div style={styles.welcomeCard}>
          <div>
            <h1 style={styles.welcomeTitle}>
              Good day, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p style={styles.welcomeSub}>
              {isRecruiter
                ? 'Manage your job postings and review applications'
                : 'Track your applications and find new opportunities'}
            </p>
          </div>
          <div style={styles.rolePill}>
            {user?.role === 'RECRUITER' ? '🏢' : '👤'} {user?.role}
          </div>
        </div>

        {/* Stats Grid */}
        {isRecruiter && stats && (
          <>
            <div style={styles.statsGrid}>
              <StatCard icon="📋" label="Total Jobs Posted" value={stats.totalJobs} color="#667eea" />
              <StatCard icon="✅" label="Active Jobs" value={stats.activeJobs} color="#10b981" />
              <StatCard icon="📥" label="Total Applications" value={stats.totalApplications} color="#f59e0b" />
            </div>

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Recent Job Postings</h2>
                <Link to="/my-jobs"><Button variant="outline" size="sm">View All</Button></Link>
              </div>
              {stats.recentJobs.length === 0 ? (
                <Card>
                  <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px 0' }}>
                    No jobs posted yet. <Link to="/jobs/new" style={{ color: '#667eea' }}>Post your first job →</Link>
                  </p>
                </Card>
              ) : (
                <div style={styles.jobList}>
                  {stats.recentJobs.map(job => (
                    <Card key={job.id} style={styles.jobItem}>
                      <div style={styles.jobItemHeader}>
                        <div>
                          <p style={styles.jobTitle}>{job.title}</p>
                          <p style={styles.jobMeta}>📍 {job.location} · 💼 {job.jobType}</p>
                        </div>
                        <div style={styles.jobItemRight}>
                          <span style={styles.appCount}>{job.applicationCount} applicants</span>
                          <Link to={`/jobs/${job.id}/applications`}>
                            <Button size="sm" variant="outline">View Applications</Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.quickActions}>
              <Link to="/jobs/new"><Button size="lg">+ Post New Job</Button></Link>
              <Link to="/my-jobs"><Button size="lg" variant="secondary">My Jobs</Button></Link>
            </div>
          </>
        )}

        {isCandidate && stats && (
          <>
            <div style={styles.statsGrid}>
              <StatCard icon="📨" label="Applications Sent" value={stats.totalApplications} color="#667eea" />
              <StatCard icon="⭐" label="Shortlisted" value={stats.shortlisted} color="#10b981" />
              <StatCard icon="🏆" label="Selected" value={stats.selected} color="#f59e0b" />
              <StatCard icon="💼" label="Jobs Available" value={stats.availableJobs} color="#8b5cf6" />
            </div>

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Recent Applications</h2>
                <Link to="/my-applications"><Button variant="outline" size="sm">View All</Button></Link>
              </div>
              {(stats.recentApplications || []).length === 0 ? (
                <Card>
                  <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px 0' }}>
                    No applications yet. <Link to="/jobs" style={{ color: '#667eea' }}>Browse jobs →</Link>
                  </p>
                </Card>
              ) : (
                <div style={styles.jobList}>
                  {stats.recentApplications.map(app => (
                    <Card key={app.id} style={styles.jobItem}>
                      <div style={styles.jobItemHeader}>
                        <div>
                          <p style={styles.jobTitle}>{app.jobTitle}</p>
                          <p style={styles.jobMeta}>📍 {app.jobLocation}</p>
                        </div>
                        <span style={{
                          padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                          background: statusColors[app.status]?.bg,
                          color: statusColors[app.status]?.text,
                        }}>
                          {app.status}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.quickActions}>
              <Link to="/jobs"><Button size="lg">🔍 Browse Jobs</Button></Link>
              <Link to="/my-applications"><Button size="lg" variant="secondary">My Applications</Button></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const statusColors = {
  APPLIED:    { bg: '#dbeafe', text: '#1d4ed8' },
  REVIEWING:  { bg: '#fef9c3', text: '#854d0e' },
  SHORTLISTED:{ bg: '#dcfce7', text: '#15803d' },
  REJECTED:   { bg: '#fee2e2', text: '#b91c1c' },
  SELECTED:   { bg: '#f0fdf4', text: '#166534' },
};

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <span style={{ fontSize: 28 }}>{icon}</span>
      <p style={{ ...styles.statValue, color }}>{value}</p>
      <p style={styles.statLabel}>{label}</p>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh', padding: '32px 16px' },
  container: { maxWidth: 900, margin: '0 auto' },
  welcomeCard: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    borderRadius: 16, padding: '28px 32px', marginBottom: 28,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
  },
  welcomeTitle: { color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 6px' },
  welcomeSub: { color: 'rgba(255,255,255,0.7)', fontSize: 14, margin: 0 },
  rolePill: {
    background: 'rgba(255,255,255,0.1)', color: '#fff',
    padding: '8px 18px', borderRadius: 20,
    fontSize: 13, fontWeight: 700, border: '1px solid rgba(255,255,255,0.2)',
  },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 },
  statCard: {
    background: '#fff', borderRadius: 12, padding: '20px',
    boxShadow: '0 1px 6px rgba(0,0,0,0.07)', textAlign: 'center',
    border: '1px solid #e5e7eb',
  },
  statValue: { fontSize: 32, fontWeight: 800, margin: '8px 0 4px' },
  statLabel: { color: '#6b7280', fontSize: 13, margin: 0 },
  section: { marginBottom: 28 },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 700, color: '#111827', margin: 0 },
  jobList: { display: 'flex', flexDirection: 'column', gap: 10 },
  jobItem: { padding: '16px 20px' },
  jobItemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  jobTitle: { margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: '#111827' },
  jobMeta: { margin: 0, fontSize: 12, color: '#6b7280' },
  jobItemRight: { display: 'flex', alignItems: 'center', gap: 12 },
  appCount: { fontSize: 12, color: '#667eea', fontWeight: 600 },
  quickActions: { display: 'flex', gap: 12, marginTop: 8 },
};
