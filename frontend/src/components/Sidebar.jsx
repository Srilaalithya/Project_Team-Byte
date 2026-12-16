import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>⚡ RecallOps <span>AI</span></h2>
      <p className="menu-label">WORKSPACE</p>
      <nav>
        <NavLink to="/" end>▦ Dashboard</NavLink>
        <NavLink to="/onboarding">＋ Project Onboarding</NavLink>
        <NavLink to="/assistant">🤖 AI Assistant</NavLink>
        <NavLink to="/history">↗ Deployment History</NavLink>
        <NavLink to="/simulator">◈ Deployment Simulator</NavLink>
        <NavLink to="/memory">🧠 Memory Center</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <p>AI-powered DevOps</p>
        <small>Pipeline Intelligence Platform</small>
      </div>
    </aside>
  );
}