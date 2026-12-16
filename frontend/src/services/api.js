const API_BASE_URL = 'http://localhost:8000/api';

export async function fetchDeployments(fallbackData) {
  try {
    const res = await fetch(`${API_BASE_URL}/deployments`);
    if (!res.ok) throw new Error('Backend offline');
    return await res.json();
  } catch {
    return fallbackData;
  }
}

export async function runRiskSimulation(payload, fallbackResult) {
  try {
    const res = await fetch(`${API_BASE_URL}/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Backend offline');
    return await res.json();
  } catch {
    return fallbackResult;
  }
}

export async function fetchMemories(fallbackMemories) {
  try {
    const res = await fetch(`${API_BASE_URL}/memories`);
    if (!res.ok) throw new Error('Backend offline');
    return await res.json();
  } catch {
    return fallbackMemories;
  }
}