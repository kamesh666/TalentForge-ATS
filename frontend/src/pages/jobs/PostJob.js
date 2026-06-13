import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import { Card, Input, Textarea, Select, Button, PageHeader } from '../../components/common';
import toast from 'react-hot-toast';

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    salary: '', skills: '', jobType: 'FULL_TIME',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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
      await jobsAPI.create({ ...form, salary: parseFloat(form.salary) });
      toast.success('Job posted successfully!');
      navigate('/my-jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <PageHeader title="Post a New Job" subtitle="Fill in the details to attract the right candidates" />

        <div style={styles.layout}>
          <form onSubmit={handleSubmit}>
            <Card>
              <h2 style={styles.sectionTitle}>Job Details</h2>
              <Input label="Job Title *" placeholder="e.g. Senior Java Developer" value={form.title} onChange={set('title')} error={errors.title} />
              <div style={styles.row}>
                <div style={{ flex: 1 }}>
                  <Input label="Location *" placeholder="e.g. Chennai, Remote, Bangalore" value={form.location} onChange={set('location')} error={errors.location} />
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
              <Input label="Required Skills *" placeholder="e.g. Java, Spring Boot, React, MySQL (comma separated)" value={form.skills} onChange={set('skills')} error={errors.skills} />
              <Textarea label="Job Description *" rows={8} placeholder="Describe the role, responsibilities, requirements, and what you offer..." value={form.description} onChange={set('description')} error={errors.description} />
            </Card>

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <Button type="submit" disabled={loading} size="lg">
                {loading ? 'Posting...' : 'Post Job'}
              </Button>
              <Button type="button" variant="secondary" size="lg" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>

          {/* Tips sidebar */}
          <div>
            <Card style={styles.tipsCard}>
              <h3 style={styles.tipsTitle}>💡 Tips for a great job post</h3>
              <ul style={styles.tipsList}>
                <li>Use a clear, specific job title</li>
                <li>List the exact skills required</li>
                <li>Include salary to attract more applicants</li>
                <li>Describe growth opportunities</li>
                <li>Mention remote / hybrid options</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#f9fafb', minHeight: '100vh', padding: '32px 16px' },
  container: { maxWidth: 900, margin: '0 auto' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 260px', gap: 24, alignItems: 'start' },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#111827', margin: '0 0 18px' },
  row: { display: 'flex', gap: 16 },
  tipsCard: { background: '#fefce8', border: '1px solid #fde68a' },
  tipsTitle: { fontSize: 14, fontWeight: 700, color: '#92400e', margin: '0 0 12px' },
  tipsList: { color: '#78350f', fontSize: 13, lineHeight: 2, paddingLeft: 18, margin: 0 },
};
