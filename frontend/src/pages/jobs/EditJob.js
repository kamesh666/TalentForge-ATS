import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { Card, Input, Textarea, Select, Button, PageHeader, Spinner } from '../../components/common';
import toast from 'react-hot-toast';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    jobsAPI.getById(id)
      .then(res => {
        const job = res.data.data;
        setForm({
          title: job.title || '',
          description: job.description || '',
          location: job.location || '',
          salary: job.salary || '',
          skills: job.skills || '',
          jobType: job.jobType || 'FULL_TIME',
        });
      })
      .catch(() => toast.error('Failed to load job'))
      .finally(() => setFetching(false));
  }, [id]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Job title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.salary || isNaN(form.salary) || +form.salary <= 0) e.salary = 'Valid salary is required';
    if (!form.skills.trim()) e.skills = 'At least one skill is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await jobsAPI.update(id, { ...form, salary: parseFloat(form.salary) });
      toast.success('Job updated successfully!');
      navigate(`/jobs/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update job');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <Spinner />;
  if (!form) return <div style={{ textAlign: 'center', padding: 60 }}>Job not found</div>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <PageHeader title="Edit Job Posting" subtitle="Update your job listing details" />

        <form onSubmit={handleSubmit}>
          <Card>
            <h2 style={styles.sectionTitle}>Job Details</h2>
            <Input label="Job Title *" placeholder="e.g. Senior Java Developer" value={form.title} onChange={set('title')} error={errors.title} />
            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <Input label="Location *" placeholder="e.g. Chennai, Remote" value={form.location} onChange={set('location')} error={errors.location} />
              </div>
              <div style={{ flex: 1 }}>
                <Input label="Annual Salary (₹) *" type="number" placeholder="e.g. 1200000" value={form.salary} onChange={set('salary')} error={errors.salary} />
              </div>
            </div>
            <Select label="Job Type *" value={form.jobType} onChange={set('jobType')}>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </Select>
            <Input label="Required Skills *" placeholder="Java, Spring Boot, React (comma separated)" value={form.skills} onChange={set('skills')} error={errors.skills} />
            <Textarea label="Job Description *" rows={8} value={form.description} onChange={set('description')} error={errors.description} />
          </Card>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <Button type="submit" disabled={loading} size="lg">
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button type="button" variant="secondary" size="lg" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh', padding: '32px 16px' },
  container: { maxWidth: 720, margin: '0 auto' },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#111827', margin: '0 0 18px' },
  row: { display: 'flex', gap: 16 },
};
