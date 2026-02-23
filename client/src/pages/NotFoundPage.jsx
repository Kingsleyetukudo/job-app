import { Link } from 'react-router-dom';
import Panel from '../components/common/Panel';

const NotFoundPage = () => (
  <div className="auth-wrap">
    <Panel className="auth-card">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you requested does not exist.</p>
      <Link className="solid-btn" to="/">
        Back Home
      </Link>
    </Panel>
  </div>
);

export default NotFoundPage;
