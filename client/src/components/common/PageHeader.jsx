const PageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="page-header">
    <div>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      {description ? <p className="muted">{description}</p> : null}
    </div>
    {actions ? <div className="header-actions">{actions}</div> : null}
  </div>
);

export default PageHeader;
