import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import StatCard from '../components/common/StatCard';
import { applicationService } from '../services/applicationService';

const DashboardPage = () => {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    applicationService
      .list({ page: 1, limit: 50 })
      .then((result) => setApplications(result.items))
      .catch(() => setApplications([]));
  }, []);

  const stats = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter((item) => item.status === 'applied').length;
    const interviews = applications.filter((item) => item.status === 'interviewing').length;
    const offers = applications.filter((item) => item.status === 'offered').length;
    return { total, applied, interviews, offers };
  }, [applications]);

  return (
    <div className="stack-lg">
      <PageHeader
        eyebrow="Workspace"
        title="Dashboard"
        description="A quick view of your current pipeline and progress."
      />

      <section className="stats-grid">
        <StatCard label="Total Applications" value={stats.total} hint="All tracked roles" />
        <StatCard label="Applied" value={stats.applied} hint="Submitted applications" />
        <StatCard label="Interviews" value={stats.interviews} hint="Active interview loops" />
        <StatCard label="Offers" value={stats.offers} hint="Positive outcomes" />
      </section>

      <Panel>
        <h2>Recent Applications</h2>
        <div className="list-table">
          {applications.slice(0, 8).map((item) => (
            <article key={item._id} className="list-row">
              <div>
                <h3>{item.position}</h3>
                <p className="muted">{item.company}</p>
              </div>
              <span className={`status-badge status-${item.status || 'saved'}`}>{item.status || 'saved'}</span>
            </article>
          ))}
          {!applications.length ? <p className="muted">No applications yet. Add your first one in Tracker.</p> : null}
        </div>
      </Panel>
    </div>
  );
};

export default DashboardPage;
