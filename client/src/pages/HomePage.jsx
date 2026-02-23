import { FiArrowRight, FiCheckCircle, FiTrendingUp, FiZap } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="home">
      <section className="hero panel">
        <p className="eyebrow">AI-first job hunt workflow</p>
        <h1>Build better applications in less time.</h1>
        <p className="muted">
          Organize every role, tailor every resume to the job description, and track every stage from
          saved to offer in one workspace.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="solid-btn">
            Start Free
            <FiArrowRight />
          </Link>
          <Link to="/dashboard" className="ghost-btn">
            View Dashboard
          </Link>
        </div>
      </section>

      <section className="feature-grid">
        <article className="panel feature-card">
          <FiZap />
          <h2>AI Tailoring</h2>
          <p>Generate role-specific resume drafts and keyword suggestions instantly.</p>
        </article>
        <article className="panel feature-card">
          <FiCheckCircle />
          <h2>Application Tracker</h2>
          <p>Keep status, interview notes, and follow-up dates in one place.</p>
        </article>
        <article className="panel feature-card">
          <FiTrendingUp />
          <h2>Progress Insights</h2>
          <p>See conversion trends so you can improve your strategy every week.</p>
        </article>
      </section>
    </div>
  );
};

export default HomePage;
