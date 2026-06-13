import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { Spinner, Button, EmptyState } from '../../components/common';
import toast from 'react-hot-toast';

export default function JobList() {
  const { user, isRecruiter } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  const fetchJobs = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await jobsAPI.getAll(params);
      setJobs(res.data.data || []);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs({ keyword: keyword || undefined, location: location || undefined });
  };

  const handleClear = () => {
    setKeyword('');
    setLocation('');
    fetchJobs();
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Hero section */}
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>Find Your Next Opportunity</h1>
          <p style={styles.heroSub}>Discover {jobs.length}+ active job openings</p>

          <form onSubmit={handleSearch} style={styles.searchForm}>
            <div style={styles.searchGroup}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                placeholder="Search by title, skills, keywords..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <div style={styles.searchGroup}>
              <span style={styles.searchIcon}>📍</span>
              <input
                placeholder="Location (e.g. Chennai, Remote)"
                value={location}
                onChange={e => setLocation(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <button type="submit" style={styles.searchBtn}>Search</button>
            {(keyword || location) && (
              <button type="button" onClick={handleClear} style={styles.clearBtn}>Clear</button>
            )}
          </form>
        </div>

        <div style={styles.content}>
          <div style={styles.toolbar}>
            <p style={styles.resultCount}>
              {loading ? 'Loading...' : `${jobs.length} job${jobs.length !== 1 ? 's' : ''} found`}
            </p>
            {isRecruiter && (
              <Link to="/jobs/new">
                <Button>+ Post Job</Button>
              </Link>
            )}
          </div>

          {loading ? <Spinner /> : jobs.length === 0 ? (
            <EmptyState
              icon="🔎"
              title="No jobs found"
              description="Try different keywords or clear your filters"
              action={<Button variant="outline" onClick={handleClear}>Clear Filters</Button>}
            />
          ) : (
            <div style={styles.grid}>
              {jobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function JobCard({ job }) {
  const salaryFormatted = job.salary
    ? `₹${(job.salary / 100000).toFixed(1)} LPA`
    : 'Not disclosed';

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr);
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  return (
    <div style={styles.card}>
      <div style={styles.cardTop}>
        <div style={styles.companyIcon}>
          {job.recruiterName?.[0]?.toUpperCase() || '🏢'}
        </div>
        <div style={styles.cardMeta}>
          <span style={styles.postedBy}>{job.recruiterName}</span>
          <span style={styles.postedTime}>{timeAgo(job.createdAt)}</span>
        </div>
      </div>

      <h3 style={styles.jobTitle}>{job.title}</h3>

      <div style={styles.tags}>
        <span style={styles.tag}>📍 {job.location}</span>
        <span style={styles.tag}>💼 {job.jobType?.replace('_', ' ')}</span>
        <span style={styles.tag}>💰 {salaryFormatted}</span>
      </div>

      <p style={styles.description}>
        {job.description?.length > 100 ? job.description.substring(0, 100) + '...' : job.description}
      </p>

      <div style={styles.skills}>
        {job.skills?.split(',').slice(0, 3).map(s => (
          <span key={s.trim()} style={styles.skillTag}>{s.trim()}</span>
        ))}
        {job.skills?.split(',').length > 3 && (
          <span style={styles.moreSkills}>+{job.skills.split(',').length - 3} more</span>
        )}
      </div>

      <div style={styles.cardFooter}>
        <span style={styles.appCount}>👥 {job.applicationCount || 0} applicants</span>
        <Link to={`/jobs/${job.id}`} style={styles.viewBtn}>View Details →</Link>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh' },
  container: { maxWidth: 1100, margin: '0 auto', padding: '0 16px 40px' },
  hero: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '48px 32px',
    textAlign: 'center',
    marginBottom: 32,
  },
  heroTitle: { color: '#fff', fontSize: 36, fontWeight: 800, margin: '0 0 8px' },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 16, margin: '0 0 28px' },
  searchForm: { display: 'flex', gap: 10, maxWidth: 780, margin: '0 auto', flexWrap: 'wrap' },
  searchGroup: {
    flex: 1, minWidth: 200,
    display: 'flex', alignItems: 'center',
    background: '#fff', borderRadius: 10,
    padding: '4px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  searchIcon: { marginRight: 8, fontSize: 16 },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: 14, padding: '8px 0', color: '#111827' },
  searchBtn: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', border: 'none', padding: '12px 24px',
    borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14,
  },
  clearBtn: {
    background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)',
    padding: '12px 18px', borderRadius: 10, cursor: 'pointer', fontSize: 14,
  },
  content: { },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  resultCount: { color: '#6b7280', fontSize: 14, margin: 0, fontWeight: 500 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 18 },
  card: {
    background: '#fff', borderRadius: 14, padding: 22,
    border: '1px solid #e5e7eb',
    boxShadow: '0 1px 6px rgba(0,0,0,0.05)',
    transition: 'all 0.2s',
    cursor: 'pointer',
  },
  cardTop: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 },
  companyIcon: {
    width: 40, height: 40, borderRadius: 10,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 16,
  },
  cardMeta: { display: 'flex', flexDirection: 'column' },
  postedBy: { fontSize: 13, fontWeight: 600, color: '#374151' },
  postedTime: { fontSize: 11, color: '#9ca3af' },
  jobTitle: { fontSize: 17, fontWeight: 800, color: '#111827', margin: '0 0 10px', lineHeight: 1.3 },
  tags: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  tag: { fontSize: 12, color: '#6b7280', background: '#f3f4f6', padding: '3px 10px', borderRadius: 20 },
  description: { fontSize: 13, color: '#6b7280', margin: '0 0 12px', lineHeight: 1.6 },
  skills: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 },
  skillTag: {
    background: '#ede9fe', color: '#6d28d9',
    padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
  },
  moreSkills: { color: '#9ca3af', fontSize: 11, padding: '3px 0' },
  cardFooter: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 12, borderTop: '1px solid #f3f4f6',
  },
  appCount: { fontSize: 12, color: '#9ca3af' },
  viewBtn: {
    color: '#667eea', fontSize: 13, fontWeight: 700,
    textDecoration: 'none', transition: 'gap 0.2s',
  },
};
