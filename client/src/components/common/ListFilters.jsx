import TextField from './TextField';

const ListFilters = ({
  searchLabel,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  statusValue,
  onStatusChange,
  showStatus = false
}) => (
  <div className="form-grid">
    <TextField
      label={searchLabel}
      value={searchValue}
      onChange={onSearchChange}
      placeholder={searchPlaceholder}
    />
    {showStatus ? (
      <label className="field">
        <span>Status</span>
        <select value={statusValue} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All statuses</option>
          <option value="saved">Saved</option>
          <option value="applied">Applied</option>
          <option value="interviewing">Interviewing</option>
          <option value="offered">Offered</option>
          <option value="rejected">Rejected</option>
          <option value="accepted">Accepted</option>
        </select>
      </label>
    ) : null}
  </div>
);

export default ListFilters;
