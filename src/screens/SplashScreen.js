import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing, SafeAreaView, Image } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { getActiveDevice } from '../services/deviceStorage';

export default function SplashScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const loadingAnim = useRef(new Animated.Value(-100)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(loadingAnim, {
        toValue: 300,
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();

    let mounted = true;

    const navigateByRegistrationState = async () => {
      let activeDevice = null;
      try {
        activeDevice = await getActiveDevice();
      } catch (error) {
        console.warn('[Splash] Failed to read active device. Routing to registration.', error);
      }
      if (!mounted) return;
      navigation.replace(activeDevice ? 'MainApp' : 'Registration');
    };

    const timer = setTimeout(() => {
      navigateByRegistrationState();
    }, 3000);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [navigation, loadingAnim, pulseAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.gradientTopLeft} />
      <View style={styles.gradientBottomRight} />

      <View style={styles.content}>
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Image 
              source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZ01v2vBFu-SD0F3aP3q4ir7qk2YigmYYJbj90kV8kPXt13__t6CIIRzD30KuDFQ6zeWAyYi3vJAtNyGvcUN--aIxbFWWTyo4Cfw9fqL6i8g4jS049TGbfABUda22LhA8jnJaCZ_qn0uM6I5--E-cWSVlnfHTx7YDlVHzxnAUj499Gp5dhOdICSyjbAnh4cCXJmpwilj2D4jceUvhj9L0gqiPL_3u7bfTl7ifVzenn42BoZBAnsVNwbD5UDwaSKJLxfUmUrwiQ8J8H'}}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>GenStep AI</Text>
          <Text style={styles.subtitle}>Smart Navigation for Independence</Text>
        </View>

        <View style={styles.loadingSection}>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, { transform: [{ translateX: loadingAnim }] }]} />
          </View>
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>Optimizing AI Pathways</Text>
            <View style={styles.systemOnlineBadge}>
              <Animated.View style={[styles.pulseDot, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.systemOnlineText}>System Online</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Empowering safer mobility through intelligent environmental awareness.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const getStyles = (colors, isDark) => StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  gradientTopLeft: {
    position: 'absolute',
    top: '-15%',
    left: '-20%',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: isDark ? 'rgba(0, 77, 100, 0.3)' : 'rgba(190, 233, 255, 0.4)', 
  },
  gradientBottomRight: {
    position: 'absolute',
    bottom: '-15%',
    right: '-20%',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: isDark ? 'rgba(27, 109, 36, 0.2)' : 'rgba(163, 246, 156, 0.3)',
  },
  content: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 32,
    zIndex: 10,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    marginBottom: 32,
  },
  logo: {
    width: '80%',
    height: '80%',
    borderRadius: 60,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '300',
    color: colors.outline,
    letterSpacing: 0.5,
  },
  loadingSection: {
    width: 200,
    alignItems: 'center',
    marginTop: 32,
  },
  progressBarBg: {
    height: 4,
    width: '100%',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '40%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  statusContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    color: colors.outline,
    marginBottom: 12,
  },
  systemOnlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.surfaceVariant,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondary,
    marginRight: 8,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },
  systemOnlineText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.onSecondaryContainer,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: colors.outline,
    opacity: 0.8,
    textAlign: 'center',
    lineHeight: 18,
  },
});
