import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    { title: 'Total Deployments', value: '128', change: '+12 this week', icon: '🚀' },
    { title: 'Successful Builds', value: '112', change: '87.5% success rate', icon: '✅' },
    { title: 'Failed Pipelines', value: '16', change: 'Needs attention', icon: '⚠️' },
    { title: 'Issues Remembered', value: '34', change: 'From past incidents', icon: '🧠' },
  ];

  const chartData = [
    { day: 'Mon', success: 14, failed: 2 },
    { day: 'Tue', success: 18, failed: 1 },
    { day: 'Wed', success: 15, failed: 4 },
    { day: 'Thu', success: 22, failed: 2 },
    { day: 'Fri', success: 20, failed: 3 },
    { day: 'Sat', success: 12, failed: 2 },
    { day: 'Sun', success: 11, failed: 2 },
  ];

  const deployments = [
    { name: 'Frontend Production', branch: 'main', status: 'Success', time: '2 min ago' },
    { name: 'Backend API', branch: 'develop', status: 'Failed', time: '18 min ago' },
    { name: 'Authentication Service', branch: 'main', status: 'Success', time: '1 hour ago' },
    { name: 'Database Migration', branch: 'feature/db', status: 'Running', time: 'Just now' },
  ];

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Monitor, analyze and improve your CI/CD pipelines.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="status running">Demo Data Mode</span>
          <div className="profile">👤 Developer</div>
        </div>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">YOUR DEVOPS COMMAND CENTER</p>
          <h2>Welcome back, Developer 👋</h2>
          <p>Here's what's happening with your pipelines today.</p>
        </div>
        <button onClick={() => navigate('/onboarding')}>＋ New Deployment</button>
      </section>

      <section className="stats">
        {stats.map((item) => (
          <div className="stat-card" key={item.title}>
            <div className="stat-top">
              <span>{item.title}</span>
              <span>{item.icon}</span>
            </div>
            <h2>{item.value}</h2>
            <small>{item.change}</small>
          </div>
        ))}
      </section>

      <section className="panel" style={{ marginBottom: '25px' }}>
        <div className="panel-heading">
          <div>
            <h3>Weekly Deployment Activity</h3>
            <p>Successful vs. failed pipeline builds (Demo Data)</p>
          </div>
        </div>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
              <XAxis dataKey="day" stroke="#8290aa" fontSize={12} />
              <YAxis stroke="#8290aa" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#10172a',
                  border: '1px solid #26334b',
                  borderRadius: '8px',
                  color: '#e8ecf5',
                }}
              />
              <Bar dataKey="success" name="Success" fill="#71d9ae" radius={[4, 4, 0, 0]} />
              <Bar dataKey="failed" name="Failed" fill="#ff8585" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel deployments">
          <div className="panel-heading">
            <div>
              <h3>Recent Deployments</h3>
              <p>Latest pipeline activity</p>
            </div>
            <Link to="/history">View all →</Link>
          </div>

          {deployments.map((item) => (
            <div className="deployment-row" key={item.name}>
              <div>
                <strong>{item.name}</strong>
                <small>{item.branch} · {item.time}</small>
              </div>
              <span className={`status ${item.status.toLowerCase()}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>

        <div className="panel ai-panel">
          <div className="ai-icon">🧠</div>
          <h3>RecallOps Intelligence</h3>
          <p>Your AI memory system helps identify recurring pipeline failures and reuse solutions from previous incidents.</p>
          <div className="insight">
            <strong>💡 Smart Insight</strong>
            <p>Past incident patterns will appear here once pipeline data is connected.</p>
          </div>
          <button className="secondary-btn" onClick={() => navigate('/memory')}>
            Explore Memory Center →
          </button>
        </div>
      </section>

      <footer>RecallOps AI · Intelligent DevOps Pipeline Assistant · Demo Preview</footer>
    </>
  );
}