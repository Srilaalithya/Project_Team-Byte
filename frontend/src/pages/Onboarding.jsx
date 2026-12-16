import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [selectedStack, setSelectedStack] = useState(['React', 'Node.js']);
  const [details, setDetails] = useState('');
  const [fileName, setFileName] = useState('');
  const [savedProjects, setSavedProjects] = useState(() => {
    const saved = localStorage.getItem('recallops_projects');
    return saved ? JSON.parse(saved) : [];
  });

  const stacks = ['React', 'Vite', 'Node.js', 'Python', 'FastAPI', 'Docker', 'PostgreSQL', 'AWS'];

  const toggleStack = (tech) => {
    setSelectedStack((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    const newProject = {
      id: Date.now(),
      name: projectName,
      repo: repoUrl || 'https://github.com',
      stack: selectedStack,
      file: fileName || 'No config uploaded',
      details,
    };

    const updated = [newProject, ...savedProjects];
    setSavedProjects(updated);
    localStorage.setItem('recallops_projects', JSON.stringify(updated));

    setProjectName('');
    setRepoUrl('');
    setDetails('');
    setFileName('');
  };

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Project Onboarding</h1>
          <p>Connect a new repository, select your tech stack, and upload pipeline configs.</p>
        </div>
        <div className="profile">👤 Developer</div>
      </header>

      <section className="content-grid" style={{ marginTop: '28px' }}>
        <form className="panel form-stack" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <h3>Configure New Project</h3>
              <p>Set up deployment tracking and AI memory context</p>
            </div>
          </div>

          <label className="field-label">Project Name *</label>
          <input
            className="dark-input"
            type="text"
            placeholder="e.g., RecallOps Frontend"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />

          <label className="field-label">GitHub Repository URL</label>
          <input
            className="dark-input"
            type="text"
            placeholder="https://github.com"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />

          <label className="field-label">Technology Stack</label>
          <div className="chip-group">
            {stacks.map((tech) => (
              <button
                type="button"
                key={tech}
                className={`chip ${selectedStack.includes(tech) ? 'chip-active' : ''}`}
                onClick={() => toggleStack(tech)}
              >
                {tech}
              </button>
            ))}
          </div>

          <label className="field-label">Upload Config or Dockerfile (.yml, .json, .env)</label>
          <input className="dark-input" type="file" onChange={handleFileChange} />
          {fileName && <small className="file-tag">Attached: {fileName}</small>}

          <label className="field-label">Project Architecture Details</label>
          <textarea
            className="dark-input"
            rows="3"
            placeholder="Describe build commands, environment variables, or deployment targets..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />

          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            <button type="submit">＋ Save & Onboard Project</button>
            <button type="button" className="secondary-btn" onClick={() => navigate('/simulator')}>
              Test in Simulator →
            </button>
          </div>
        </form>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Onboarded Projects ({savedProjects.length})</h3>
              <p>Active workspaces connected to RecallOps</p>
            </div>
          </div>

          {savedProjects.length === 0 ? (
            <div className="insight">
              <strong>No projects onboarded yet</strong>
              <p>Fill out the form on the left to register your first service.</p>
            </div>
          ) : (
            savedProjects.map((proj) => (
              <div className="deployment-row" key={proj.id}>
                <div>
                  <strong>{proj.name}</strong>
                  <small>{proj.stack.join(' · ')} — {proj.file}</small>
                </div>
                <span className="status success">Active</span>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}