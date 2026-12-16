import { Routes, Route } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import AiAssistant from './pages/AiAssistant';
import DeploymentHistory from './pages/DeploymentHistory';
import Simulator from './pages/Simulator';
import MemoryCenter from './pages/MemoryCenter';

function App() {
  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/assistant" element={<AiAssistant />} />
          <Route path="/history" element={<DeploymentHistory />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/memory" element={<MemoryCenter />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;