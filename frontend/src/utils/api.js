const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

async function post(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (networkError) {
    throw new Error('Could not reach the dispatch server. Check your signal or call the shop directly.');
  }

  let data = {};
  try {
    data = await response.json();
  } catch (parseError) {
    data = {};
  }

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'The request failed. Please call the shop directly.');
  }
  return data;
}

export function sendDispatch(payload) {
  return post('/api/dispatch', payload);
}

export function sendFleetInquiry(payload) {
  return post('/api/fleet-inquiry', payload);
}
