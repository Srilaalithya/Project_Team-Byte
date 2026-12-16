import { useState } from 'react';

const initialMemories = [
  { id: 1, type: 'Incident Memory', title: 'CORS Policy Blocked Frontend API Calls', fix: 'Added production Vercel/Vite origin to FastAPI CORSMiddleware allow_origins.' },
  { id: 2, type: 'Successful Pattern', title: 'Zero-Downtime Vite Build Caching', fix: 'Cached node_modules keyed by package-lock.json hash; reduced build time by 45%.' },
  { id: 3, type: 'Project Memory', title: 'Database Connection Pool Limit', fix: 'Set max_connections=20 on staging PostgreSQL to prevent worker exhaustion.' },
];

export default function MemoryCenter() {
  const [memories, setMemories] = useState(initialMemories);
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Incident Memory');
  const [fix, setFix] = useState('');

  const addMemory = (e) => {
    e.preventDefault();
    if (!title.trim() || !fix.trim()) return;
    setMemories([{ id: Date.now(), type, title, fix }, ...memories]);
    setTitle('');
    setFix('');
  };

  const visible = filter === 'All' ? memories : memories.filter((m) => m.type === filter);

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Memory Center</h1>
          <p>Browse learned incident resolutions, project rules, and successful deployment patterns.</p>
        </div>
      </header>

      <div className="chip-group" style={{ marginTop: '24px' }}>
        {['All', 'Incident Memory', 'Successful Pattern', 'Project Memory'].map((tab) => (
          <button
            key={tab}
            className={`chip ${filter === tab ? 'chip-active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <section className="content-grid" style={{ marginTop: '20px' }}>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Stored Memories ({visible.length})</h3>
              <p>AI knowledge base built from your team's deployments</p>
            </div>
          </div>

          {visible.map((mem) => (
            <div className="insight" key={mem.id}>
              <strong>[{mem.type}] {mem.title}</strong>
              <p>{mem.fix}</p>
            </div>
          ))}
        </div>

        <form className="panel form-stack" onSubmit={addMemory}>
          <h3>Store New Memory</h3>
          <label className="field-label">Category</label>
          <select className="dark-input" value={type} onChange={(e) => setType(e.target.value)}>
            <option>Incident Memory</option>
            <option>Successful Pattern</option>
            <option>Project Memory</option>
          </select>

          <label className="field-label">Title</label>
          <input
            className="dark-input"
            type="text"
            placeholder="e.g., Fixed 502 Bad Gateway on Vite Preview"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label className="field-label">Resolution / Takeaway</label>
          <textarea
            className="dark-input"
            rows="4"
            placeholder="Document what caused the issue and how to prevent it..."
            value={fix}
            onChange={(e) => setFix(e.target.value)}
            required
          />

          <button type="submit">🧠 Save to Memory</button>
        </form>
      </section>
    </>
  );
}