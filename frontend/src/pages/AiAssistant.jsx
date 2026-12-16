import { useState } from 'react';

const initialDeployments = [
  { id: 'DEP-1042', service: 'Frontend Production', branch: 'main', status: 'Success', date: '2026-12-16 20:45', duration: '1m 42s', commit: 'feat: add router layout' },
  { id: 'DEP-1041', service: 'Backend API', branch: 'develop', status: 'Failed', date: '2026-12-16 19:30', duration: '0m 54s', commit: 'fix: auth token middleware' },
  { id: 'DEP-1040', service: 'Authentication Service', branch: 'main', status: 'Success', date: '2026-12-16 18:12', duration: '2m 10s', commit: 'chore: update jwt expiry' },
  { id: 'DEP-1039', service: 'Database Migration', branch: 'feature/db', status: 'Running', date: '2026-12-16 21:10', duration: '0m 28s', commit: 'db: add incident_memories table' },
  { id: 'DEP-1038', service: 'Worker Queue', branch: 'main', status: 'Failed', date: '2026-12-15 16:05', duration: '3m 15s', commit: 'refactor: redis retry logic' },
];

export default function DeploymentHistory() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(initialDeployments[0]);

  const filtered = initialDeployments.filter((d) => {
    const matchesSearch =
      d.service.toLowerCase().includes(search.toLowerCase()) ||
      d.branch.toLowerCase().includes(search.toLowerCase()) ||
      d.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Deployment History</h1>
          <p>Search, filter, and inspect past CI/CD pipeline runs.</p>
        </div>
      </header>

      <div className="filter-bar" style={{ marginTop: '24px' }}>
        <input
          className="dark-input"
          type="text"
          placeholder="Search by service, branch, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chip-group">
          {['All', 'Success', 'Failed', 'Running'].map((status) => (
            <button
              key={status}
              className={`chip ${statusFilter === status ? 'chip-active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <section className="content-grid" style={{ marginTop: '20px' }}>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Pipelines ({filtered.length})</h3>
              <p>Click any row to view deployment details</p>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p style={{ color: '#8290aa', fontSize: '13px' }}>No matching deployments found.</p>
          ) : (
            filtered.map((item) => (
              <div
                className="deployment-row"
                key={item.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelected(item)}
              >
                <div>
                  <strong>{item.id} · {item.service}</strong>
                  <small>{item.branch} · {item.date} ({item.duration})</small>
                </div>
                <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
              </div>
            ))
          )}
        </div>

        <div className="panel ai-panel">
          <h3>Deployment Details</h3>
          {selected && (
            <>
              <div className="insight">
                <strong>{selected.id} — {selected.service}</strong>
                <p>Branch: {selected.branch}</p>
                <p>Commit: {selected.commit}</p>
                <p>Duration: {selected.duration}</p>
                <p>Timestamp: {selected.date}</p>
              </div>
              <span className={`status ${selected.status.toLowerCase()}`}>{selected.status}</span>
            </>
          )}
        </div>
      </section>
    </>
  );
}