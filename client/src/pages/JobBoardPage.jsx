import { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/common/ConfirmModal';
import ListFilters from '../components/common/ListFilters';
import PaginationControls from '../components/common/PaginationControls';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import TextField from '../components/common/TextField';
import usePaginatedListQuery from '../hooks/usePaginatedListQuery';
import usePaginatedResource from '../hooks/usePaginatedResource';
import { jobService } from '../services/jobService';

const JobBoardPage = () => {
  const [form, setForm] = useState({
    title: '',
    company: '',
    description: '',
    location: '',
    sourceUrl: '',
    requiredSkills: ''
  });
  const [ingestForm, setIngestForm] = useState({
    source: 'remotive',
    role: '',
    location: '',
    limit: 20
  });
  const [packagePreview, setPackagePreview] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [saving, setSaving] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [loadingPackageId, setLoadingPackageId] = useState(null);
  const [errors, setErrors] = useState({});
  const [filters, setFilters] = useState({ role: '', location: '' });
  const {
    setPage,
    query,
    meta,
    searchQuery,
    setSearchQuery,
    setExtraParams,
    goPrevious,
    goNext
  } = usePaginatedListQuery({ limit: 8, initialExtra: { role: '', location: '' } });
  const { items: jobs, reload, optimisticInsert, optimisticRemove } = usePaginatedResource({
    fetcher: jobService.list,
    query
  });

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const updateIngestField = (field, value) => setIngestForm((prev) => ({ ...prev, [field]: value }));
  const updateFilter = (field, value) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    setExtraParams(next);
    setPage(1);
  };

  const handleAddJob = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Job title is required.';
    if (!form.company.trim()) nextErrors.company = 'Company is required.';
    if (form.requiredSkills && form.requiredSkills.split(',').filter((s) => s.trim()).length === 0) {
      nextErrors.requiredSkills = 'Add at least one skill or leave blank.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const created = await jobService.create({
        title: form.title,
        company: form.company,
        description: form.description,
        location: form.location,
        sourceUrl: form.sourceUrl,
        requiredSkills: form.requiredSkills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean)
      });
      optimisticInsert(created, { trimTo: query.limit });
      toast.success('Job added');
      setForm({
        title: '',
        company: '',
        description: '',
        location: '',
        sourceUrl: '',
        requiredSkills: ''
      });
      setPage(1);
      await reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add job');
    } finally {
      setSaving(false);
    }
  };

  const handleIngest = async (event) => {
    event.preventDefault();
    setIngesting(true);
    try {
      await jobService.ingest({
        source: ingestForm.source,
        role: ingestForm.role,
        location: ingestForm.location,
        limit: Number(ingestForm.limit || 20)
      });
      toast.success('Jobs imported');
      await reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to import jobs');
    } finally {
      setIngesting(false);
    }
  };

  const handleGeneratePackage = async (job) => {
    setLoadingPackageId(job._id);
    try {
      const result = await jobService.generatePackage(job._id);
      setPackagePreview(result);
      toast.success('Package generated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate package');
    } finally {
      setLoadingPackageId(null);
    }
  };

  const handleDownloadPackage = async (job, type, format) => {
    try {
      const response = await jobService.downloadPackage(job._id, type, format);
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${job.title}-${type}.${format}`.replace(/\s+/g, '-').toLowerCase();
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download package');
    }
  };

  const handleSubmit = async (job) => {
    try {
      const payload = packagePreview?.jobId === job._id ? { coverLetter: packagePreview.coverLetter } : {};
      await jobService.submit(job._id, payload);
      toast.success('Submitted to tracker');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    }
  };

  const handleDelete = (job) => {
    setDeleteCandidate(job);
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    const snapshot = deleteCandidate;
    setDeleteCandidate(null);
    optimisticRemove(snapshot._id);
    try {
      await jobService.remove(snapshot._id);
      toast.success('Job deleted');
    } catch (error) {
      optimisticInsert(snapshot, { prepend: false, trimTo: query.limit });
      toast.error(error.response?.data?.message || 'Failed to delete job');
      await reload();
    }
  };

  return (
    <div className="stack-lg">
      <ConfirmModal
        open={Boolean(deleteCandidate)}
        title="Delete Job?"
        description={`Remove ${deleteCandidate?.title || 'this job'} from your board.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      <PageHeader
        eyebrow="Jobs"
        title="Job Board"
        description="Add jobs, review match scores, and generate tailored application packages."
      />

      <section className="split-grid">
        <Panel>
          <h2>Add Job</h2>
          <form className="form-grid" onSubmit={handleAddJob}>
            <TextField
              label="Job Title"
              value={form.title}
              onChange={(v) => {
                updateField('title', v);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              error={errors.title}
            />
            <TextField
              label="Company"
              value={form.company}
              onChange={(v) => {
                updateField('company', v);
                if (errors.company) setErrors((prev) => ({ ...prev, company: '' }));
              }}
              error={errors.company}
            />
            <TextField label="Location" value={form.location} onChange={(v) => updateField('location', v)} />
            <TextField label="Source URL" value={form.sourceUrl} onChange={(v) => updateField('sourceUrl', v)} />
            <TextField
              label="Required Skills (comma-separated)"
              value={form.requiredSkills}
              onChange={(v) => updateField('requiredSkills', v)}
              placeholder="Node.js, MongoDB, AWS"
              error={errors.requiredSkills}
            />
            <TextField
              label="Job Description"
              value={form.description}
              onChange={(v) => updateField('description', v)}
              multiline
            />
            <button className="solid-btn" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Add Job'}
            </button>
          </form>
        </Panel>

        <Panel>
          <h2>Import Jobs</h2>
          <form className="form-grid" onSubmit={handleIngest}>
            <label className="field">
              <span>Source</span>
              <select value={ingestForm.source} onChange={(event) => updateIngestField('source', event.target.value)}>
                <option value="remotive">Remotive (remote)</option>
                <option value="adzuna">Adzuna (requires API key)</option>
              </select>
            </label>
            <TextField label="Role" value={ingestForm.role} onChange={(v) => updateIngestField('role', v)} placeholder="Backend Engineer" />
            <TextField label="Location" value={ingestForm.location} onChange={(v) => updateIngestField('location', v)} placeholder="Remote or City" />
            <TextField label="Limit" value={String(ingestForm.limit)} onChange={(v) => updateIngestField('limit', v)} />
            <button className="solid-btn" type="submit" disabled={ingesting}>
              {ingesting ? 'Importing...' : 'Import Jobs'}
            </button>
          </form>
        </Panel>
      </section>

      <Panel>
        <h2>Available Jobs</h2>
        <ListFilters
          searchLabel="Search Jobs"
          searchPlaceholder="Role, company, keywords"
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <div className="form-grid">
          <TextField
            label="Role Filter"
            value={filters.role}
            onChange={(v) => updateFilter('role', v)}
            placeholder="e.g. Backend Engineer"
          />
          <TextField
            label="Location Filter"
            value={filters.location}
            onChange={(v) => updateFilter('location', v)}
            placeholder="Remote, New York, London"
          />
        </div>
        <div className="list-table">
            {jobs.map((job) => (
              <article key={job._id} className="list-row">
                <div>
                  <h3>{job.title}</h3>
                  <p className="muted">{job.company}</p>
                  <p className="muted">{job.location || 'Location not specified'}</p>
                  {job.sourceUrl ? (
                    <a className="muted" href={job.sourceUrl} target="_blank" rel="noreferrer">
                      View source
                    </a>
                  ) : null}
                </div>
                <div className="row-actions">
                  <span className="status-badge status-applied">{job.matchScore || 0}% match</span>
                  <button
                    className="ghost-btn"
                    type="button"
                    onClick={() => handleGeneratePackage(job)}
                    disabled={loadingPackageId === job._id}
                  >
                    {loadingPackageId === job._id ? 'Generating...' : 'Generate'}
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleSubmit(job)}>
                    Submit
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDownloadPackage(job, 'resume', 'pdf')}>
                    Resume PDF
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDownloadPackage(job, 'cover', 'pdf')}>
                    Cover PDF
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDownloadPackage(job, 'resume', 'txt')}>
                    Resume TXT
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDownloadPackage(job, 'cover', 'txt')}>
                    Cover TXT
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDelete(job)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
            {!jobs.length ? <p className="muted">No jobs yet. Add one to get started.</p> : null}
          </div>
          <PaginationControls meta={meta} onPrevious={goPrevious} onNext={goNext} />
      </Panel>

      <Panel>
        <h2>Generated Application Package</h2>
        {!packagePreview ? <p className="muted">Generate a package to preview tailored resume and cover letter.</p> : null}
        {packagePreview ? (
          <div className="split-grid">
            <div>
              <h3>Tailored Resume</h3>
              <pre className="result-block">{packagePreview.tailoredResume}</pre>
            </div>
            <div>
              <h3>Cover Letter</h3>
              <pre className="result-block">{packagePreview.coverLetter}</pre>
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
};

export default JobBoardPage;
