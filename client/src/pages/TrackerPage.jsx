import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/common/ConfirmModal';
import ListFilters from '../components/common/ListFilters';
import PaginationControls from '../components/common/PaginationControls';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import TextField from '../components/common/TextField';
import usePaginatedListQuery from '../hooks/usePaginatedListQuery';
import usePaginatedResource from '../hooks/usePaginatedResource';
import { applicationService } from '../services/applicationService';

const initialForm = { company: '', position: '', jobDescription: '', status: 'saved' };
const STATUS_FLOW = ['saved', 'applied', 'interviewing', 'offered', 'accepted'];
const DELETE_COMMIT_DELAY_MS = 3500;

const TrackerPage = () => {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const pendingDeleteTimersRef = useRef({});
  const {
    setPage,
    query,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    goPrevious,
    goNext
  } = usePaginatedListQuery({ limit: 8, withStatus: true });
  const { items: applications, meta, reload, optimisticInsert, optimisticUpdate, optimisticRemove } = usePaginatedResource({
    fetcher: applicationService.list,
    query
  });

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleCreate = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = 'Company is required.';
    if (!form.position.trim()) nextErrors.position = 'Position is required.';
    if (!form.jobDescription.trim() || form.jobDescription.trim().length < 30) {
      nextErrors.jobDescription = 'Job description should be at least 30 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const created = await applicationService.create(form);
      optimisticInsert(created, { trimTo: query.limit });
      toast.success('Application added');
      setForm(initialForm);
      if (query.page !== 1) {
        setPage(1);
      }
      await reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add application');
    } finally {
      setSaving(false);
    }
  };

  const handleAdvanceStatus = async (application) => {
    const currentIndex = STATUS_FLOW.indexOf(application.status || 'saved');
    const nextStatus = STATUS_FLOW[Math.min(currentIndex + 1, STATUS_FLOW.length - 1)];
    const previousStatus = application.status;

    if (nextStatus === previousStatus) return;

    optimisticUpdate(application._id, { status: nextStatus });

    try {
      await applicationService.update(application._id, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
    } catch (error) {
      optimisticUpdate(application._id, { status: previousStatus });
      toast.error(error.response?.data?.message || 'Failed to update status');
      await reload();
    }
  };

  const handleDelete = async (application) => {
    setDeleteCandidate(application);
  };

  const confirmDelete = () => {
    if (!deleteCandidate) return;

    const snapshot = deleteCandidate;
    setDeleteCandidate(null);
    optimisticRemove(snapshot._id);

    const timer = setTimeout(async () => {
      delete pendingDeleteTimersRef.current[snapshot._id];
      try {
        await applicationService.remove(snapshot._id);
      } catch (error) {
        optimisticInsert(snapshot, { prepend: false, trimTo: query.limit });
        toast.error(error.response?.data?.message || 'Failed to delete application');
        await reload();
      }
    }, DELETE_COMMIT_DELAY_MS);

    pendingDeleteTimersRef.current[snapshot._id] = timer;

    toast(
      (t) => (
        <span>
          Application removed.
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              const pending = pendingDeleteTimersRef.current[snapshot._id];
              if (pending) {
                clearTimeout(pending);
                delete pendingDeleteTimersRef.current[snapshot._id];
                optimisticInsert(snapshot, { prepend: true, trimTo: query.limit });
                toast.dismiss(t.id);
                toast.success('Delete undone');
              }
            }}
          >
            Undo
          </button>
        </span>
      ),
      { duration: DELETE_COMMIT_DELAY_MS }
    );
  };

  useEffect(
    () => () => {
      Object.values(pendingDeleteTimersRef.current).forEach((timer) => clearTimeout(timer));
    },
    []
  );

  return (
    <div className="stack-lg">
      <ConfirmModal
        open={Boolean(deleteCandidate)}
        title="Delete Application?"
        description={`This will remove ${deleteCandidate?.position || 'this application'} from your tracker.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      <PageHeader
        eyebrow="Pipeline"
        title="Application Tracker"
        description="Capture each opportunity and keep statuses up to date."
      />

      <section className="split-grid">
        <Panel>
          <h2>Add Application</h2>
          <form className="form-grid" onSubmit={handleCreate}>
            <TextField
              label="Company"
              value={form.company}
              onChange={(v) => {
                setField('company', v);
                if (errors.company) setErrors((prev) => ({ ...prev, company: '' }));
              }}
              error={errors.company}
            />
            <TextField
              label="Position"
              value={form.position}
              onChange={(v) => {
                setField('position', v);
                if (errors.position) setErrors((prev) => ({ ...prev, position: '' }));
              }}
              error={errors.position}
            />
            <TextField
              label="Job Description"
              value={form.jobDescription}
              onChange={(v) => setField('jobDescription', v)}
              multiline
              error={errors.jobDescription}
              helper="Include role requirements and key responsibilities."
            />
            <button className="solid-btn" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Add to Tracker'}
            </button>
          </form>
        </Panel>

        <Panel>
          <h2>Tracked Applications</h2>
          <ListFilters
            searchLabel="Search"
            searchPlaceholder="Company, role, keywords"
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            showStatus
            statusValue={statusFilter}
            onStatusChange={setStatusFilter}
          />
          <div className="list-table">
            {applications.map((item) => (
              <article key={item._id} className="list-row">
                <div>
                  <h3>{item.position}</h3>
                  <p className="muted">{item.company}</p>
                </div>
                <div className="row-actions">
                  <span className={`status-badge status-${item.status || 'saved'}`}>{item.status || 'saved'}</span>
                  <button className="ghost-btn" type="button" onClick={() => handleAdvanceStatus(item)}>
                    Advance
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDelete(item)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
            {!applications.length ? <p className="muted">No applications tracked yet.</p> : null}
          </div>
          <PaginationControls
            meta={meta}
            onPrevious={goPrevious}
            onNext={goNext}
          />
        </Panel>
      </section>
    </div>
  );
};

export default TrackerPage;
