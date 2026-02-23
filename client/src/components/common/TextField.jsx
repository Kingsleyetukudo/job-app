const TextField = ({
  label,
  value,
  onChange,
  placeholder = '',
  type = 'text',
  multiline = false,
  required = false,
  error = '',
  helper = '',
  inputProps = {}
}) => (
  <label className="field">
    <span>{label}</span>
    {multiline ? (
      <textarea
        rows={6}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        {...inputProps}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        {...inputProps}
      />
    )}
    {error ? <p className="field-error">{error}</p> : null}
    {!error && helper ? <p className="field-helper">{helper}</p> : null}
  </label>
);

export default TextField;
