import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useAppTheme } from '../theme/ThemeProvider';
import { getActiveDevice } from '../services/deviceStorage';
import {
  fetchHealth,
  fetchTelemetry,
  triggerFindStick,
  triggerPlaySound,
  triggerRestModeStart,
  triggerRestModeStop,
} from '../services/deviceApi';

export default function DashboardScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const [activeDevice, setActiveDevice] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [health, setHealth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState('');
  const [pollDelayMs, setPollDelayMs] = useState(1000);
  const [isFindStickLoading, setIsFindStickLoading] = useState(false);
  const [isPlaySoundLoading, setIsPlaySoundLoading] = useState(false);
  const [isRestModeLoading, setIsRestModeLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const restModeEnabled = telemetry?.rest_mode_enabled === true;

  const isStale = useMemo(() => {
    const updatedAt = telemetry?.updated_at_unix;
    if (!updatedAt) return false;
    return Date.now() / 1000 - updatedAt > 3;
  }, [telemetry]);

  const recentAlerts = useMemo(() => {
    if (!telemetry) return [];

    const items = [];
    if (telemetry.alert_level > 0) {
      items.push({
        title: `Alert Level ${telemetry.alert_level}`,
        desc: telemetry.intense_condition ? 'Severe condition detected' : 'Caution level elevated',
        time: 'Live',
        type: telemetry.alert_level >= 2 ? 'warning' : 'success',
      });
    }

    if (telemetry.camera_hazards?.stairs_detected) {
      items.push({
        title: 'Stairs Detected',
        desc: 'Use caution in current direction',
        time: 'Live',
        type: 'warning',
      });
    }

    if (telemetry.camera_hazards?.labels?.length) {
      items.push({
        title: 'Camera Hazard Labels',
        desc: telemetry.camera_hazards.labels.slice(0, 2).join(', '),
        time: 'Live',
        type: 'warning',
      });
    }

    if (telemetry.sos?.last_result === 'sent') {
      items.push({
        title: 'SOS Sent',
        desc: telemetry.sos.last_trigger_reason || 'Emergency message sent',
        time: 'Live',
        type: 'success',
      });
    }

    if (items.length === 0) {
      items.push({
        title: 'No Active Alerts',
        desc: 'Device reports normal conditions',
        time: 'Live',
        type: 'success',
      });
    }

    return items.slice(0, 3);
  }, [telemetry]);

  const environmentSummary = useMemo(() => {
    if (!telemetry) return 'Waiting for telemetry data.';
    if (telemetry.drop_off) return 'Drop-off detected. Slow down and use caution.';
    if (telemetry.is_step) return 'Step detected ahead.';
    if (telemetry.intense_condition) return 'Intense hazard condition reported.';
    if (telemetry.camera_hazards?.general_hazard_detected) {
      return `Hazard detected: ${telemetry.camera_hazards.labels?.join(', ') || 'unknown object'}.`;
    }
    return 'Path is clear.';
  }, [telemetry]);

  const handleFindStick = async () => {
    if (!activeDevice) {
      setErrorText('No active device available.');
      return;
    }

    setIsFindStickLoading(true);
    try {
      const apiHost = activeDevice.apiHost || activeDevice.hostname;
      const { payload } = await triggerFindStick(apiHost, activeDevice.apiPort || 80);
      const locationText = payload.location
        ? ` Lat: ${payload.location.lat}, Lng: ${payload.location.lng}`
        : '';
      setActionMessage(`${payload.message || 'Find Stick triggered.'}${locationText}`);
      setErrorText('');
    } catch (error) {
      setErrorText(error?.message || 'Failed to run Find Stick action.');
    } finally {
      setIsFindStickLoading(false);
    }
  };

  const handlePlaySound = async () => {
    if (!activeDevice) {
      setErrorText('No active device available.');
      return;
    }

    setIsPlaySoundLoading(true);
    try {
      const apiHost = activeDevice.apiHost || activeDevice.hostname;
      const { payload } = await triggerPlaySound(apiHost, activeDevice.apiPort || 80);
      setActionMessage(payload.message || 'Play Sound action triggered.');
      setErrorText('');
    } catch (error) {
      setErrorText(error?.message || 'Failed to run Play Sound action.');
    } finally {
      setIsPlaySoundLoading(false);
    }
  };

  const handleRestMode = async () => {
    if (!activeDevice) {
      setErrorText('No active device available.');
      return;
    }

    setIsRestModeLoading(true);
    try {
      const apiHost = activeDevice.apiHost || activeDevice.hostname;
      const action = restModeEnabled ? triggerRestModeStop : triggerRestModeStart;
      const { payload } = await action(apiHost, activeDevice.apiPort || 80);
      setTelemetry((current) =>
        current ? { ...current, rest_mode_enabled: payload.rest_mode_enabled === true } : current
      );
      setActionMessage(
        payload.message ||
          (payload.rest_mode_enabled
            ? 'Rest Mode enabled. Buzzer is disabled.'
            : 'Rest Mode disabled. Buzzer resumed.')
      );
      setErrorText('');
    } catch (error) {
      setErrorText(
        error?.message || (restModeEnabled ? 'Failed to disable Rest Mode.' : 'Failed to enable Rest Mode.')
      );
    } finally {
      setIsRestModeLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isCancelled = false;
      let timer = null;

      const poll = async () => {
        try {
          const device = await getActiveDevice();
          if (!device) {
            if (!isCancelled) {
              setActiveDevice(null);
              setTelemetry(null);
              setHealth(null);
              setErrorText('No paired device found. Pair your device first.');
              setIsLoading(false);
            }
            return;
          }

          const apiHost = device.apiHost || device.hostname;
          const [{ payload: healthPayload }, { payload: telemetryPayload }] = await Promise.all([
            fetchHealth(apiHost, device.apiPort || 80),
            fetchTelemetry(apiHost, device.apiPort || 80),
          ]);

          if (isCancelled) return;
          setActiveDevice(device);
          setHealth(healthPayload);
          setTelemetry(telemetryPayload);
          setErrorText('');
          setIsLoading(false);
          setPollDelayMs(1000);
        } catch (error) {
          if (isCancelled) return;
          setErrorText(error?.message || 'Failed to fetch device telemetry.');
          setIsLoading(false);
          setPollDelayMs((current) => Math.min(5000, Math.max(1000, current * 2)));
        } finally {
          if (!isCancelled) {
            timer = setTimeout(poll, pollDelayMs);
          }
        }
      };

      setIsLoading(true);
      poll();

      return () => {
        isCancelled = true;
        if (timer) clearTimeout(timer);
      };
    }, [pollDelayMs])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>GenStep AI</Text>
          <Text style={styles.deviceSubTitle}>{activeDevice?.hostname || 'No active device'}</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.centerStateText}>Loading telemetry...</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {errorText ? (
          <View style={styles.errorBanner}>
            <Icon name="error-outline" size={18} color={colors.onErrorContainer} />
            <Text style={styles.errorBannerText}>{errorText}</Text>
          </View>
        ) : null}

        {/* Device Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusInfo}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {isStale ? 'Telemetry Stale' : health?.status === 'ok' ? 'GenStep Stick Active' : 'Checking Device'}
              </Text>
            </View>
            <View style={styles.batteryContainer}>
              <Icon name={telemetry?.camera_enabled ? 'videocam' : 'videocam-off'} size={20} color={colors.secondary} />
              <Text style={styles.batteryText}>{telemetry?.camera_enabled ? 'Cam On' : 'Cam Off'}</Text>
            </View>
          </View>
          
          <View style={styles.metricGrid}>
            <View style={[styles.metricItem, styles.metricDivider]}>
              <Icon name="social-distance" size={24} color={colors.primary} />
              <Text style={styles.metricValue}>
                {telemetry?.obstacle_distance_m == null ? '--' : Math.round(telemetry.obstacle_distance_m * 100)}
              </Text>
              <Text style={styles.metricLabel}>Obstacle (cm)</Text>
            </View>
            <View style={styles.metricItem}>
              <Icon name="warning" size={24} color={colors.tertiary} />
              <Text style={styles.metricValue}>{telemetry?.alert_level ?? '--'}</Text>
              <Text style={styles.metricLabel}>Alert Level</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionButton, isFindStickLoading && styles.actionButtonDisabled]}
            onPress={handleFindStick}
            disabled={isFindStickLoading || isPlaySoundLoading || isRestModeLoading}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.primaryContainer }]}>
              <Icon name="place" size={24} color={colors.primary} />
            </View>
            <Text style={styles.actionText}>{isFindStickLoading ? 'Finding...' : 'Find Stick'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, isPlaySoundLoading && styles.actionButtonDisabled]}
            onPress={handlePlaySound}
            disabled={isPlaySoundLoading || isFindStickLoading || isRestModeLoading}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.secondaryContainer }]}>
              <Icon name="volume-up" size={24} color={colors.secondary} />
            </View>
            <Text style={styles.actionText}>{isPlaySoundLoading ? 'Playing...' : 'Play Sound'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, isRestModeLoading && styles.actionButtonDisabled]}
            onPress={handleRestMode}
            disabled={isRestModeLoading || isFindStickLoading || isPlaySoundLoading}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainerHigh }]}>
              <Icon name="bedtime" size={24} color={colors.tertiary} />
            </View>
            <Text style={styles.actionText}>
              {isRestModeLoading ? (restModeEnabled ? 'Disabling...' : 'Enabling...') : restModeEnabled ? 'Stop Rest' : 'Rest Mode'}
            </Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainerHigh }]}>
              <Icon name="emergency" size={24} color={colors.tertiary} />
            </View>
            <Text style={styles.actionText}>SOS</Text>
          </TouchableOpacity> */}
        </View>
        {actionMessage ? <Text style={styles.actionMessage}>{actionMessage}</Text> : null}

        {/* Recent Alerts Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {/* <TouchableOpacity>
            <Text style={styles.seeAllText}>See all</Text>
          </TouchableOpacity> */}
        </View>

        {recentAlerts.map((alert, index) => (
          <View key={index} style={styles.alertCard}>
            <View style={[styles.alertIconCircle, 
              alert.type === 'warning' ? { backgroundColor: colors.tertiaryContainer } : { backgroundColor: colors.secondaryContainer }
            ]}>
              <Icon name={alert.type === 'warning' ? 'warning' : 'check-circle'} 
                    size={20} 
                    color={alert.type === 'warning' ? colors.tertiary : colors.secondary} />
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>{alert.title}</Text>
              <Text style={styles.alertDesc}>{alert.desc}</Text>
            </View>
            <Text style={styles.alertTime}>{alert.time}</Text>
          </View>
        ))}

        {/* Detected Environment */}
        <View style={styles.envCard}>
          <View style={styles.envHeader}>
            <Text style={styles.envTitle}>Detected Environment</Text>
            <Icon name="visibility" size={20} color={colors.primary} />
          </View>
          <Text style={styles.envDesc}>{environmentSummary}</Text>
        </View>

        {/* Bottom padding for tab bar spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors, isDark) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  deviceSubTitle: {
    fontSize: 12,
    color: colors.outline,
    marginTop: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surfaceContainer,
  },
  scrollContent: {
    padding: 24,
  },
  centerState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  centerStateText: {
    marginLeft: 8,
    color: colors.onSurfaceVariant,
    fontSize: 13,
  },
  errorBanner: {
    backgroundColor: colors.errorContainer,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  errorBannerText: {
    color: colors.onErrorContainer,
    marginLeft: 8,
    flex: 1,
    fontSize: 12,
  },
  statusCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: isDark ? 0.2 : 0.08,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.secondary,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  batteryText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.onSecondaryContainer,
    marginLeft: 4,
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.surfaceContainer,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.onSurface,
  },
  actionMessage: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    marginTop: -16,
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
  },
  alertIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginBottom: 2,
  },
  alertDesc: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  alertTime: {
    fontSize: 11,
    color: colors.outline,
    fontWeight: '500',
  },
  envCard: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
  },
  envHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  envTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.onPrimaryContainer,
  },
  envDesc: {
    fontSize: 14,
    color: colors.onPrimaryContainer,
    opacity: 0.8,
    lineHeight: 20,
    marginBottom: 16,
  },
  envButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  envButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primary,
    marginRight: 4,
  },
  bottomSpacer: {
    height: 100,
  },
});
