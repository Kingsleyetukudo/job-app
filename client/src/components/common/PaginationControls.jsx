const PaginationControls = ({ meta, onPrevious, onNext }) => (
  <div className="header-actions">
    <p className="muted">
      Page {meta?.page || 1} of {meta?.totalPages || 1} ({meta?.total || 0} total)
    </p>
    <div className="auth-links">
      <button className="ghost-btn" type="button" onClick={onPrevious} disabled={!meta?.hasPrevPage}>
        Previous
      </button>
      <button className="ghost-btn" type="button" onClick={onNext} disabled={!meta?.hasNextPage}>
        Next
      </button>
    </div>
  </div>
);

export default PaginationControls;
