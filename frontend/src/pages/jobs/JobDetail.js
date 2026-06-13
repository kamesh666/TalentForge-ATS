import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { Spinner, Button, Card, Textarea } from '../../components/common';
import toast from 'react-hot-toast';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isCandidate, isRecruiter } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    jobsAPI.getById(id)
      .then(res => setJob(res.data.data))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false));

    if (user && isCandidate) {
      applicationsAPI.getMyApplications()
        .then(res => {
          const apps = res.data.data || [];
          setAlreadyApplied(apps.some(a => String(a.jobId) === String(id)));
        })
        .catch(() => {});
    }
  }, [id, user, isCandidate]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applicationsAPI.apply(id, { coverLetter });
      toast.success('Application submitted successfully!');
      setAlreadyApplied(true);
      setShowApplyForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Deactivate this job posting?')) return;
    try {
      await jobsAPI.delete(id);
      toast.success('Job deactivated');
      navigate('/my-jobs');
    } catch {
      toast.error('Failed to deactivate job');
    }
  };

  if (loading) return <Spinner />;
  if (!job) return <div style={{ textAlign: 'center', padding: 60 }}>Job not found</div>;

  const salary = job.salary ? `₹${(job.salary / 100000).toFixed(1)} LPA` : 'Not disclosed';
  const isOwner = isRecruiter && user?.id === job.recruiterId;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Back */}
        <button onClick={() => navigate(-1)} style={styles.back}>← Back to Jobs</button>

        <div style={styles.layout}>
          {/* Main content */}
          <div style={styles.main}>
            <Card style={styles.headerCard}>
              <div style={styles.headerTop}>
                <div style={styles.companyIcon}>
                  {job.recruiterName?.[0]?.toUpperCase() || '🏢'}
                </div>
                <div>
                  <h1 style={styles.title}>{job.title}</h1>
                  <p style={styles.company}>Posted by {job.recruiterName}</p>
                </div>
              </div>

              <div style={styles.metaRow}>
                <MetaTag icon="📍" text={job.location} />
                <MetaTag icon="💼" text={job.jobType?.replace('_', ' ')} />
                <MetaTag icon="💰" text={salary} />
                <MetaTag icon="👥" text={`${job.applicationCount || 0} applicants`} />
              </div>

              {/* Action buttons */}
              <div style={styles.actions}>
                {!user && (
                  <Link to="/login"><Button size="lg">Login to Apply</Button></Link>
                )}
                {user && isCandidate && !alreadyApplied && !showApplyForm && (
                  <Button size="lg" onClick={() => setShowApplyForm(true)}>Apply Now</Button>
                )}
                {user && isCandidate && alreadyApplied && (
                  <span style={styles.appliedBadge}>✅ Already Applied</span>
                )}
                {isOwner && (
                  <>
                    <Link to={`/jobs/${id}/edit`}><Button variant="secondary">Edit Job</Button></Link>
                    <Link to={`/jobs/${id}/applications`}><Button variant="outline">View Applications</Button></Link>
                    <Button variant="danger" onClick={handleDelete}>Deactivate</Button>
                  </>
                )}
              </div>
            </Card>

            {/* Apply Form */}
            {showApplyForm && (
              <Card style={styles.applyCard}>
                <h2 style={styles.sectionTitle}>Submit Application</h2>
                <form onSubmit={handleApply}>
                  <Textarea
                    label="Cover Letter (optional)"
                    rows={5}
                    placeholder="Tell the recruiter why you're a great fit for this role..."
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 10 }}>
                    <Button type="submit" disabled={applying}>
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => setShowApplyForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Description */}
            <Card>
              <h2 style={styles.sectionTitle}>Job Description</h2>
              <p style={styles.description}>{job.description}</p>
            </Card>
          </div>

          {/* Sidebar */}
          <div style={styles.sidebar}>
            <Card>
              <h3 style={styles.sideTitle}>Required Skills</h3>
              <div style={styles.skillsGrid}>
                {job.skills?.split(',').map(s => (
                  <span key={s.trim()} style={styles.skill}>{s.trim()}</span>
                ))}
              </div>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <h3 style={styles.sideTitle}>Job Overview</h3>
              <div style={styles.overviewList}>
                <OverviewItem label="Job Type" value={job.jobType?.replace('_', ' ')} />
                <OverviewItem label="Location" value={job.location} />
                <OverviewItem label="Salary" value={salary} />
                <OverviewItem label="Applications" value={`${job.applicationCount || 0} received`} />
                <OverviewItem label="Status" value={job.active ? 'Active' : 'Closed'} />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaTag({ icon, text }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#f3f4f6', padding: '6px 14px', borderRadius: 20, fontSize: 13, color: '#374151', fontWeight: 500 }}>
      {icon} {text}
    </span>
  );
}

function OverviewItem({ label, value }) {
  return (
    <div style={{ padding: '8px 0', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{value}</span>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh', padding: '24px 16px' },
  container: { maxWidth: 1000, margin: '0 auto' },
  back: { background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: 14, fontWeight: 600, marginBottom: 20, padding: 0 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' },
  main: { display: 'flex', flexDirection: 'column', gap: 16 },
  sidebar: {},
  headerCard: {},
  headerTop: { display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 16 },
  companyIcon: {
    width: 56, height: 56, borderRadius: 12, flexShrink: 0,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 22,
  },
  title: { fontSize: 22, fontWeight: 800, color: '#111827', margin: '0 0 4px' },
  company: { color: '#6b7280', fontSize: 14, margin: 0 },
  metaRow: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 },
  actions: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  appliedBadge: {
    background: '#dcfce7', color: '#15803d',
    padding: '10px 18px', borderRadius: 8,
    fontSize: 14, fontWeight: 700,
  },
  applyCard: { background: '#f8faff', border: '2px solid #c7d2fe' },
  sectionTitle: { fontSize: 17, fontWeight: 700, color: '#111827', margin: '0 0 14px' },
  description: { fontSize: 14, color: '#374151', lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: 0 },
  sideTitle: { fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 12px' },
  skillsGrid: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  skill: { background: '#ede9fe', color: '#6d28d9', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  overviewList: {},
};
