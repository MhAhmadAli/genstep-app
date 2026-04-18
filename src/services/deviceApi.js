const DEFAULT_API_PORT = 80;
const REQUEST_TIMEOUT_MS = 5000;

const normalizeHostname = (value = '') =>
  value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '');

export function getDeviceBaseUrl(hostname, apiPort = DEFAULT_API_PORT) {
  const normalized = normalizeHostname(hostname);
  const hasPort = /:\d+$/.test(normalized);
  if (!normalized) throw new Error('Missing device hostname.');
  return hasPort ? `http://${normalized}` : `http://${normalized}:${apiPort}`;
}

function getCandidateBaseUrls(hostname, apiPort = DEFAULT_API_PORT) {
  const normalized = normalizeHostname(hostname);
  const hasPort = /:\d+$/.test(normalized);
  if (!normalized) throw new Error('Missing device hostname.');
  if (hasPort) return [`http://${normalized}`];
  if (apiPort === 80) return [`http://${normalized}:80`, `http://${normalized}`];
  return [`http://${normalized}:${apiPort}`];
}

export function getApiPortFromBaseUrl(baseUrl) {
  try {
    const parsed = new URL(baseUrl);
    return parsed.port ? Number(parsed.port) : 80;
  } catch (_error) {
    return DEFAULT_API_PORT;
  }
}

async function fetchJson(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { method: 'GET', signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timed out. Check if the device is reachable.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function postJson(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { method: 'POST', signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timed out. Check if the device is reachable.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHealth(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrls = getCandidateBaseUrls(hostname, apiPort);
  const failures = [];

  for (const baseUrl of baseUrls) {
    try {
      const payload = await fetchJson(`${baseUrl}/health`);
      if (!payload || typeof payload.status !== 'string') {
        throw new Error('Device returned an invalid health response.');
      }
      return { baseUrl, payload };
    } catch (error) {
      failures.push(`${baseUrl}/health -> ${error?.message || 'request failed'}`);
    }
  }

  throw new Error(
    `Unable to reach device health endpoint. Tried: ${failures.join(' | ')}`
  );
}

export async function fetchTelemetry(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrl = getDeviceBaseUrl(hostname, apiPort);
  const payload = await fetchJson(`${baseUrl}/api/telemetry`);

  if (!payload || typeof payload !== 'object') {
    throw new Error('Device returned an invalid telemetry response.');
  }

  return { baseUrl, payload };
}

export async function triggerFindStick(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrl = getDeviceBaseUrl(hostname, apiPort);
  const payload = await postJson(`${baseUrl}/api/actions/find-stick`);
  if (!payload || payload.ok !== true) {
    throw new Error(payload?.message || 'Find Stick action failed.');
  }
  return { baseUrl, payload };
}

export async function triggerPlaySound(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrl = getDeviceBaseUrl(hostname, apiPort);
  const payload = await postJson(`${baseUrl}/api/actions/play-sound`);
  if (!payload || payload.ok !== true) {
    throw new Error(payload?.message || 'Play Sound action failed.');
  }
  return { baseUrl, payload };
}

export async function triggerRestModeStart(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrl = getDeviceBaseUrl(hostname, apiPort);
  const payload = await postJson(`${baseUrl}/api/actions/rest-mode/start`);
  if (!payload || payload.ok !== true) {
    throw new Error(payload?.message || 'Rest Mode start action failed.');
  }
  return { baseUrl, payload };
}

export async function triggerRestModeStop(hostname, apiPort = DEFAULT_API_PORT) {
  const baseUrl = getDeviceBaseUrl(hostname, apiPort);
  const payload = await postJson(`${baseUrl}/api/actions/rest-mode/stop`);
  if (!payload || payload.ok !== true) {
    throw new Error(payload?.message || 'Rest Mode stop action failed.');
  }
  return { baseUrl, payload };
}
