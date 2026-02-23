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
import { resumeService } from '../services/resumeService';

const DELETE_COMMIT_DELAY_MS = 3500;

const ResumePage = () => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const pendingDeleteTimersRef = useRef({});
  const {
    setPage,
    query,
    searchQuery,
    setSearchQuery,
    goPrevious,
    goNext
  } = usePaginatedListQuery({ limit: 8 });
  const { items: resumes, meta, reload, optimisticInsert, optimisticUpdate, optimisticRemove } = usePaginatedResource({
    fetcher: resumeService.list,
    query
  });

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const created = await resumeService.create({
        title: title || 'Master Resume',
        professionalSummary: summary
      });
      optimisticInsert(created, { trimTo: query.limit });
      toast.success('Resume draft saved');
      setTitle('');
      setSummary('');
      if (query.page !== 1) {
        setPage(1);
      }
      await reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const beginRename = (resume) => {
    setEditingId(resume._id);
    setEditingTitle(resume.title || '');
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const saveRename = async (resume) => {
    const newTitle = editingTitle.trim();
    if (!newTitle || newTitle === resume.title) {
      cancelRename();
      return;
    }

    const previousTitle = resume.title;
    optimisticUpdate(resume._id, { title: newTitle });
    cancelRename();

    try {
      await resumeService.update(resume._id, { title: newTitle });
      toast.success('Resume renamed');
    } catch (error) {
      optimisticUpdate(resume._id, { title: previousTitle });
      toast.error(error.response?.data?.message || 'Failed to rename resume');
      await reload();
    }
  };

  const handleDelete = async (resume) => {
    setDeleteCandidate(resume);
  };

  const confirmDelete = () => {
    if (!deleteCandidate) return;

    const snapshot = deleteCandidate;
    setDeleteCandidate(null);
    optimisticRemove(snapshot._id);

    const timer = setTimeout(async () => {
      delete pendingDeleteTimersRef.current[snapshot._id];
      try {
        await resumeService.remove(snapshot._id);
      } catch (error) {
        optimisticInsert(snapshot, { prepend: false, trimTo: query.limit });
        toast.error(error.response?.data?.message || 'Failed to delete resume');
        await reload();
      }
    }, DELETE_COMMIT_DELAY_MS);

    pendingDeleteTimersRef.current[snapshot._id] = timer;

    toast(
      (t) => (
        <span>
          Resume removed.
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
        title="Delete Resume?"
        description={`This will remove ${deleteCandidate?.title || 'this resume'} from your drafts.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      <PageHeader
        eyebrow="Resume Lab"
        title="Master Resume Workspace"
        description="Store and version your resume drafts before tailoring."
      />

      <section className="split-grid">
        <Panel>
          <h2>New Resume Draft</h2>
          <form onSubmit={handleCreate} className="form-grid">
            <TextField label="Title" value={title} onChange={setTitle} placeholder="Senior Product Designer Resume" />
            <TextField
              label="Professional Summary"
              value={summary}
              onChange={setSummary}
              multiline
              placeholder="Write a concise summary focused on measurable impact."
              required
            />
            <button className="solid-btn" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
          </form>
        </Panel>

        <Panel>
          <h2>Saved Drafts</h2>
          <ListFilters
            searchLabel="Search Drafts"
            searchPlaceholder="Title or summary keywords"
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <div className="list-table">
            {resumes.map((resume) => (
              <article key={resume._id} className="list-row">
                <div>
                  {editingId === resume._id ? (
                    <div className="row-actions">
                      <input
                        className="inline-input"
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        autoFocus
                      />
                      <button className="solid-btn" type="button" onClick={() => saveRename(resume)}>
                        Save
                      </button>
                      <button className="ghost-btn" type="button" onClick={cancelRename}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <h3>{resume.title}</h3>
                  )}
                  <p className="muted">{resume.professionalSummary?.slice(0, 90) || 'No summary yet.'}</p>
                </div>
                <div className="row-actions">
                  <span className="status-badge status-saved">v{resume.version || 1}</span>
                  <button className="ghost-btn" type="button" onClick={() => beginRename(resume)}>
                    Rename
                  </button>
                  <button className="ghost-btn" type="button" onClick={() => handleDelete(resume)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
            {!resumes.length ? <p className="muted">No resume drafts created yet.</p> : null}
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

export default ResumePage;
