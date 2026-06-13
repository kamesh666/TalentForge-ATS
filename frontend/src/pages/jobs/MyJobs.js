import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { Card, Spinner, Button, EmptyState, PageHeader } from '../../components/common';
import toast from 'react-hot-toast';

export default function MyJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = () => {
    setLoading(true);
    jobsAPI.getMyJobs()
      .then(res => setJobs(res.data.data || []))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this job?')) return;
    try {
      await jobsAPI.delete(id);
      toast.success('Job deactivated');
      fetchJobs();
    } catch {
      toast.error('Failed to deactivate');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <PageHeader
          title="My Job Postings"
          subtitle={`${jobs.length} total posting${jobs.length !== 1 ? 's' : ''}`}
          action={<Link to="/jobs/new"><Button>+ Post New Job</Button></Link>}
        />

        {loading ? <Spinner /> : jobs.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No jobs posted yet"
            description="Create your first job posting to start receiving applications"
            action={<Link to="/jobs/new"><Button>Post First Job</Button></Link>}
          />
        ) : (
          <div style={styles.list}>
            {jobs.map(job => (
              <Card key={job.id} style={styles.card}>
                <div style={styles.cardMain}>
                  <div style={styles.left}>
                    <div style={styles.titleRow}>
                      <h3 style={styles.title}>{job.title}</h3>
                      <span style={{ ...styles.statusBadge, ...(job.active ? styles.active : styles.inactive) }}>
                        {job.active ? '● Active' : '○ Closed'}
                      </span>
                    </div>
                    <div style={styles.meta}>
                      <span>📍 {job.location}</span>
                      <span>💼 {job.jobType?.replace('_', ' ')}</span>
                      <span>💰 ₹{job.salary ? (job.salary / 100000).toFixed(1) + ' LPA' : 'N/A'}</span>
                    </div>
                    <div style={styles.skills}>
                      {job.skills?.split(',').slice(0, 4).map(s => (
                        <span key={s.trim()} style={styles.skill}>{s.trim()}</span>
                      ))}
                    </div>
                  </div>

                  <div style={styles.right}>
                    <div style={styles.appBox}>
                      <span style={styles.appNum}>{job.applicationCount || 0}</span>
                      <span style={styles.appLabel}>applicants</span>
                    </div>
                  </div>
                </div>

                <div style={styles.actions}>
                  <Link to={`/jobs/${job.id}`}>
                    <Button variant="secondary" size="sm">View</Button>
                  </Link>
                  <Link to={`/jobs/${job.id}/edit`}>
                    <Button variant="outline" size="sm">Edit</Button>
                  </Link>
                  <Link to={`/jobs/${job.id}/applications`}>
                    <Button size="sm">Applications ({job.applicationCount || 0})</Button>
                  </Link>
                  {job.active && (
                    <Button variant="danger" size="sm" onClick={() => handleDeactivate(job.id)}>
                      Deactivate
                    </Button>
                  )}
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
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: { padding: '20px 24px' },
  cardMain: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  left: { flex: 1 },
  right: {},
  titleRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 },
  title: { margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' },
  statusBadge: { fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 },
  active: { background: '#dcfce7', color: '#15803d' },
  inactive: { background: '#f3f4f6', color: '#6b7280' },
  meta: { display: 'flex', gap: 14, fontSize: 13, color: '#6b7280', marginBottom: 10, flexWrap: 'wrap' },
  skills: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  skill: { background: '#ede9fe', color: '#6d28d9', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  appBox: { textAlign: 'center', background: '#f0f4ff', borderRadius: 10, padding: '12px 20px' },
  appNum: { display: 'block', fontSize: 26, fontWeight: 800, color: '#667eea' },
  appLabel: { fontSize: 11, color: '#6b7280', fontWeight: 500 },
  actions: { display: 'flex', gap: 8, paddingTop: 14, borderTop: '1px solid #f3f4f6', flexWrap: 'wrap' },
};
