import Zeroconf from 'react-native-zeroconf';

const MDNS_SCAN_TARGETS = [
  { type: 'ssh', protocol: 'tcp' },
  { type: 'workstation', protocol: 'tcp' },
  { type: 'http', protocol: 'tcp' },
];

const normalizeHostname = (value = '') => value.toLowerCase().replace(/\.$/, '');

const getServiceHostname = (service = {}) => {
  const host = service.host || service.name || '';
  if (!host) return '';
  const normalized = normalizeHostname(host);
  return normalized.endsWith('.local') ? normalized : `${normalized}.local`;
};

const toCandidate = (service = {}) => {
  const hostname = getServiceHostname(service);
  if (!hostname) return null;

  return {
    id: hostname.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    hostname,
    displayName: service.name || hostname,
    port: service.port || 22,
    protocol: 'ssh',
    lastSeenAt: new Date().toISOString(),
  };
};

const scanForTarget = (zeroconf, target) => {
  try {
    zeroconf.scan(target.type, target.protocol, 'local.');
  } catch (_error) {
    // noop: another scan may still be in progress
  }
};

const splitHostAndPort = (value = '') => {
  const normalized = normalizeHostname(value);
  const match = normalized.match(/^([^:]+)(?::(\d+))?$/);
  if (!match) return { host: normalized, port: null };
  return { host: match[1], port: match[2] ? Number(match[2]) : null };
};

const isIpv4 = (value = '') => /^\d{1,3}(\.\d{1,3}){3}$/.test(value);
export const isIpv4Address = (value = '') => {
  const { host } = splitHostAndPort(value);
  if (!isIpv4(host)) return false;
  return host
    .split('.')
    .every((part) => Number(part) >= 0 && Number(part) <= 255);
};
const getIpv4FromService = (service = {}) => {
  const addresses = Array.isArray(service.addresses) ? service.addresses : [];
  return addresses.find((address) => isIpv4(address)) || null;
};

const stripLocalSuffix = (value = '') => normalizeHostname(value).replace(/\.local$/, '');

export function createDeviceDiscovery(onUpdate, onError) {
  const zeroconf = new Zeroconf();
  let discoveredByHostname = {};
  let scanInterval = null;

  const emitUpdate = () => {
    onUpdate(Object.values(discoveredByHostname).sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt)));
  };

  const onResolved = (service) => {
    const candidate = toCandidate(service);
    if (!candidate) return;

    discoveredByHostname[candidate.hostname] = candidate;
    emitUpdate();
  };

  zeroconf.on('resolved', onResolved);
  zeroconf.on('error', onError);

  const start = () => {
    discoveredByHostname = {};
    emitUpdate();
    MDNS_SCAN_TARGETS.forEach((target) => scanForTarget(zeroconf, target));
    scanInterval = setInterval(() => {
      MDNS_SCAN_TARGETS.forEach((target) => scanForTarget(zeroconf, target));
    }, 3000);
  };

  const stop = () => {
    if (scanInterval) {
      clearInterval(scanInterval);
      scanInterval = null;
    }
    zeroconf.stop();
  };

  const destroy = () => {
    stop();
    zeroconf.removeListener('resolved', onResolved);
    zeroconf.removeListener('error', onError);
  };

  return { start, stop, destroy };
}

export function isValidLocalHostname(hostname = '') {
  const normalized = normalizeHostname(hostname);
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.local$/.test(normalized);
}

export function isValidDeviceAddress(value = '') {
  const normalized = normalizeHostname(value);
  return isValidLocalHostname(normalized) || isIpv4Address(normalized);
}

export async function probeHostnameByMdns(hostname, timeoutMs = 5000) {
  const normalizedHostname = normalizeHostname(hostname);
  if (!isValidLocalHostname(normalizedHostname)) return false;
  const normalizedHostLabel = stripLocalSuffix(normalizedHostname);

  return new Promise((resolve) => {
    const zeroconf = new Zeroconf();
    let finished = false;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      zeroconf.stop();
      zeroconf.removeListener('resolved', onResolved);
      zeroconf.removeListener('error', onError);
      resolve(result);
    };

    const onResolved = (service) => {
      const candidate = toCandidate(service);
      const serviceHost = stripLocalSuffix(service.host || '');
      const serviceName = stripLocalSuffix(service.name || '');
      const isMatch =
        candidate?.hostname === normalizedHostname ||
        serviceHost === normalizedHostLabel ||
        serviceName === normalizedHostLabel;
      if (isMatch) finish(true);
    };

    const onError = () => {
      // Keep scanning until timeout; transient mdns errors are common on Android.
    };
    const timer = setTimeout(() => finish(false), timeoutMs);

    zeroconf.on('resolved', onResolved);
    zeroconf.on('error', onError);
    MDNS_SCAN_TARGETS.forEach((target) => scanForTarget(zeroconf, target));
  });
}

export async function resolveHostnameToIp(hostname, timeoutMs = 5000) {
  const normalizedHostname = normalizeHostname(hostname);
  if (isIpv4Address(normalizedHostname)) return normalizedHostname;
  if (!isValidLocalHostname(normalizedHostname)) return null;
  const normalizedHostLabel = stripLocalSuffix(normalizedHostname);

  return new Promise((resolve) => {
    const zeroconf = new Zeroconf();
    let finished = false;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      zeroconf.stop();
      zeroconf.removeListener('resolved', onResolved);
      zeroconf.removeListener('error', onError);
      resolve(result);
    };

    const onResolved = (service) => {
      const candidate = toCandidate(service);
      const serviceHost = stripLocalSuffix(service.host || '');
      const serviceName = stripLocalSuffix(service.name || '');
      const isMatch =
        candidate?.hostname === normalizedHostname ||
        serviceHost === normalizedHostLabel ||
        serviceName === normalizedHostLabel;
      if (!isMatch) return;
      const ipAddress = getIpv4FromService(service);
      if (ipAddress) finish(ipAddress);
    };

    const onError = () => {
      // Keep scanning until timeout; transient mdns errors are common on Android.
    };
    const timer = setTimeout(() => finish(null), timeoutMs);

    zeroconf.on('resolved', onResolved);
    zeroconf.on('error', onError);
    MDNS_SCAN_TARGETS.forEach((target) => scanForTarget(zeroconf, target));
  });
}
