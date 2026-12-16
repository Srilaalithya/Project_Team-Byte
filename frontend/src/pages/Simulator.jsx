import { useState } from 'react';

export default function Simulator() {
  const [code, setCode] = useState(
    `version: '3.8'\nservices:\n  api:\n    image: node:latest\n    environment:\n      - DEBUG=true`
  );
  const [result, setResult] = useState(null);

  const runSimulation = () => {
    const risks = [];
    if (code.includes(':latest')) risks.push('Unpinned ":latest" image tag can cause breaking builds.');
    if (code.includes('DEBUG=true')) risks.push('DEBUG=true detected in deployment configuration.');
    if (code.includes('DROP TABLE') || code.includes('rm -rf')) risks.push('Destructive command detected in script.');
    if (risks.length === 0) risks.push('No high-severity anti-patterns detected in snippet.');

    const score = code.includes('DROP TABLE') || code.includes('rm -rf')
      ? 'High Risk (84/100)'
      : risks.length > 1
      ? 'Medium Risk (52/100)'
      : 'Low Risk (18/100)';

    setResult({
      score,
      risks,
      incidentMatch: 'INC-209: Unpinned container tag caused runtime crash on Backend API (Nov 2026)',
      checks: [
        'Pin exact semantic versions for base images and packages',
        'Verify environment secrets in staging before production rollout',
        'Run automated smoke tests post-deployment',
      ],
    });
  };

  return (
    <>
      <header className="topbar">
        <div>
          <h1>Deployment Simulator</h1>
          <p>Paste code, Dockerfiles, or YAML configs to predict deployment risk before shipping.</p>
        </div>
      </header>

      <section className="content-grid" style={{ marginTop: '28px' }}>
        <div className="panel form-stack">
          <div className="panel-heading">
            <div>
              <h3>Code / Configuration Input</h3>
              <p>Paste your deployment manifest or code diff below</p>
            </div>
          </div>

          <textarea
            className="dark-input code-box"
            rows="11"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <button onClick={runSimulation}>◈ Run Risk Simulation</button>
        </div>

        <div className="panel ai-panel">
          <h3>Risk Assessment</h3>
          {!result ? (
            <div className="insight">
              <strong>Ready to simulate</strong>
              <p>Click "Run Risk Simulation" to scan for breaking changes and historical incident matches.</p>
            </div>
          ) : (
            <>
              <div className="insight">
                <strong>Risk Score: {result.score}</strong>
                {result.risks.map((r, i) => (
                  <p key={i}>• {r}</p>
                ))}
              </div>

              <div className="insight">
                <strong>🧠 Historical Incident Match</strong>
                <p>{result.incidentMatch}</p>
              </div>

              <h3 style={{ marginTop: '14px' }}>Recommended Checks</h3>
              {result.checks.map((c, i) => (
                <div className="deployment-row" key={i}>
                  <small>✅ {c}</small>
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </>
  );
}