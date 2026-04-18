import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Image, Animated, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getActiveDevice } from '../services/deviceStorage';

const DEFAULT_DEVICE_IP = '10.95.153.135';
const DEFAULT_DEVICE_NAME = 'GenStep Device';

export default function RegistrationScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const [nickname, setNickname] = useState(DEFAULT_DEVICE_NAME);
  const [manualHostname, setManualHostname] = useState(DEFAULT_DEVICE_IP);
  const [isPairing, setIsPairing] = useState(false);

  const radarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(radarAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, [radarAnim]);

  useEffect(() => {
    let mounted = true;

    const bootstrapExistingDevice = async () => {
      const activeDevice = await getActiveDevice();
      if (!mounted) return;
      if (!activeDevice) {
        setNickname(DEFAULT_DEVICE_NAME);
        setManualHostname(DEFAULT_DEVICE_IP);
        return;
      }
      setNickname(activeDevice.nickname || DEFAULT_DEVICE_NAME);
      setManualHostname(activeDevice.hostname || activeDevice.apiHost || DEFAULT_DEVICE_IP);
    };

    bootstrapExistingDevice();

    return () => {
      mounted = false;
    };
  }, []);

  const canPair = !isPairing;

  const scalePulse = radarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1.2],
  });
  const opacityPulse = radarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0],
  });

  const onPairPress = async () => {
    setIsPairing(true);

    try {
      navigation.replace('MainApp');
    } finally {
      setIsPairing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardWrapper}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.canGoBack() && navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Guardian</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.radarSection}>
            <View style={styles.radarContainer}>
              <Animated.View style={[styles.radarCircle, { transform: [{ scale: scalePulse }], opacity: opacityPulse }]} />
              <View style={styles.radarStaticCircle} />
              <View style={styles.logoContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZ01v2vBFu-SD0F3aP3q4ir7qk2YigmYYJbj90kV8kPXt13__t6CIIRzD30KuDFQ6zeWAyYi3vJAtNyGvcUN--aIxbFWWTyo4Cfw9fqL6i8g4jS049TGbfABUda22LhA8jnJaCZ_qn0uM6I5--E-cWSVlnfHTx7YDlVHzxnAUj499Gp5dhOdICSyjbAnh4cCXJmpwilj2D4jceUvhj9L0gqiPL_3u7bfTl7ifVzenn42BoZBAnsVNwbD5UDwaSKJLxfUmUrwiQ8J8H' }}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusBadgeText}>Manual Setup</Text>
              </View>
            </View>
            <View style={styles.radarTextContent}>
              <Text style={styles.title}>Connecting Smart Stick</Text>
              <Text style={styles.subtitle}>Keep your GenStep Stick on the same Wi-Fi network</Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.deviceFoundHeader}>
              <View style={styles.rowCenter}>
                <View style={styles.iconCircle}>
                  <Icon name="router" size={28} color={colors.primary} />
                </View>
                <View style={styles.headerTextContainer}>
                  <Text style={styles.deviceFoundLabel}>PAIRING MODE</Text>
                  <Text style={styles.deviceName}>{DEFAULT_DEVICE_NAME}</Text>
                </View>
              </View>
              <Icon name="edit" size={28} color={colors.primary} />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Device Nickname</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Dad's Walking Stick"
                placeholderTextColor={colors.outline}
                value={nickname}
                onChangeText={setNickname}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Hostname (.local) or IP</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, styles.monoInput]}
                  placeholder="genstep-stick.local or 192.168.1.50"
                  placeholderTextColor={colors.outline}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={manualHostname}
                  onChangeText={setManualHostname}
                />
                <Icon name="wifi" size={20} color={colors.outline} style={styles.inputIcon} />
              </View>
            </View>

            <Text style={styles.statusHint}>
              Default device IP is <Text style={styles.statusHintStrong}>{DEFAULT_DEVICE_IP}</Text>. You can still enter a .local hostname or another IP.
            </Text>

          </View>

          <TouchableOpacity
            style={[styles.buttonPrimary, !canPair && styles.buttonPrimaryDisabled]}
            onPress={onPairPress}
            disabled={!canPair}
          >
            <Text style={styles.buttonPrimaryText}>{isPairing ? 'Pairing...' : 'Pair Device Now'}</Text>
            <Icon name="arrow-forward" size={20} color={colors.onPrimary} style={styles.buttonIconSpacing} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpLink}>
            <Icon name="help-outline" size={18} color={colors.primary} />
            <Text style={styles.helpText}>Can&apos;t find your device? Troubleshooting</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const getStyles = (colors, isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  keyboardWrapper: {
    flex: 1,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  radarSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  radarContainer: {
    width: 250,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  radarCircle: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 2,
    borderColor: isDark ? 'rgba(135, 208, 242, 0.2)' : 'rgba(0, 77, 100, 0.2)',
  },
  radarStaticCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(135, 208, 242, 0.1)' : 'rgba(0, 77, 100, 0.1)',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 40,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    // position: 'absolute',
    // bottom: 0,
    // right: 0,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(136, 217, 130, 0.2)' : 'rgba(27, 109, 36, 0.1)',
    elevation: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondary,
    marginRight: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: colors.onSecondaryContainer,
    letterSpacing: 1,
  },
  radarTextContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    fontWeight: '300',
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
    elevation: 1,
  },
  deviceFoundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    marginLeft: 16,
  },
  deviceFoundLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.outline,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    width: 190,
  },
  formGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 1,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputIcon: {
    position: 'absolute',
    right: 16,
    zIndex: 1,
  },
  input: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 15,
    color: colors.onSurface,
  },
  monoInput: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 1,
  },
  deviceList: {
    gap: 10,
  },
  deviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    padding: 12,
  },
  deviceOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryContainer,
  },
  deviceOptionContent: {
    marginLeft: 10,
    flex: 1,
  },
  deviceOptionName: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  deviceOptionHost: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  statusHint: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    marginBottom: 12,
  },
  statusHintStrong: {
    color: colors.primary,
    fontWeight: '700',
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    marginBottom: 14,
  },
  buttonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 12,
  },
  buttonSecondaryText: {
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimaryDisabled: {
    opacity: 0.45,
  },
  buttonPrimaryText: {
    color: colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonIconSpacing: {
    marginLeft: 8,
  },
  helpLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  helpText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    opacity: 0.8,
  },
});
