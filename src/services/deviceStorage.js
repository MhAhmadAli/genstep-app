const HARDCODED_DEVICE = {
  id: 'genstep-default-device',
  nickname: 'GenStep Device',
  hostname: '10.95.153.135',
  apiHost: '10.95.153.135',
  apiPort: 80,
  baseUrl: 'http://10.95.153.135:80',
  protocol: 'http',
  port: 80,
  pairedAt: new Date(0).toISOString(),
  lastSeenAt: new Date().toISOString(),
  isActive: true,
};

export const makeDeviceId = (hostname = HARDCODED_DEVICE.hostname) =>
  String(hostname).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export async function getPairedDevices() {
  return [HARDCODED_DEVICE];
}

export async function getActiveDeviceId() {
  return HARDCODED_DEVICE.id;
}

export async function getActiveDevice() {
  return HARDCODED_DEVICE;
}

export async function savePairedDevice(_device) {
  return {
    ...HARDCODED_DEVICE,
    nickname: HARDCODED_DEVICE.nickname,
  };
}

export async function setActiveDevice(deviceId) {
  return deviceId;
}
