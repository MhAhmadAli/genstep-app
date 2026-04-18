import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../theme/ThemeProvider';

export default function AlertsScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const alerts = [
    { title: "Obstacle Detected", desc: "Obstacle in pathway, avoid right side.", time: "2 min ago", type: "warning", action: "Review Scan" },
    { title: "Low Battery", desc: "GenStep Stick is at 15%", time: "30 min ago", type: "error", action: "Mute" },
  ];

  const getIconStatus = (type) => {
    switch(type) {
      case 'warning': return { icon: 'warning', bg: colors.tertiaryContainer, fg: colors.tertiary };
      case 'error': return { icon: 'error', bg: colors.error || '#ffdad6', fg: colors.error || '#ba1a1a' };
      case 'success': return { icon: 'check-circle', bg: colors.secondaryContainer, fg: colors.secondary };
      case 'info': return { icon: 'info', bg: colors.primaryContainer, fg: colors.primary };
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>System Alerts</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.filterRow}>
          <TouchableOpacity style={styles.activeFilter}>
            <Text style={styles.activeFilterText}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inactiveFilter}>
            <Text style={styles.inactiveFilterText}>Warnings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inactiveFilter}>
            <Text style={styles.inactiveFilterText}>System</Text>
          </TouchableOpacity>
        </View>

        {alerts.map((alert, idx) => {
          const status = getIconStatus(alert.type);
          return (
            <View key={idx} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: status.bg }]}>
                  <Icon name={status.icon} size={22} color={status.fg} />
                </View>
                <View style={{flex: 1}}>
                  <Text style={styles.cardTitle}>{alert.title}</Text>
                  <Text style={styles.cardTime}>{alert.time}</Text>
                </View>
              </View>
              <Text style={styles.cardDesc}>{alert.desc || alert.AI}</Text>
              
              {/* <View style={styles.actionRow}>
                <TouchableOpacity>
                  <Text style={styles.actionText}>{alert.action}</Text>
                </TouchableOpacity>
              </View> */}
            </View>
          );
        })}

        <View style={{height: 100}} />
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
    padding: 24,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
  },
  scrollContent: {
    padding: 24,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  activeFilter: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeFilterText: {
    color: colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  inactiveFilter: {
    backgroundColor: colors.surfaceContainerHigh,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  inactiveFilterText: {
    color: colors.onSurfaceVariant,
    fontWeight: 'bold',
    fontSize: 13,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.2 : 0.05,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  cardTime: {
    fontSize: 12,
    color: colors.outline,
    marginTop: 2,
  },
  cardDesc: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    lineHeight: 20,
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainer,
    paddingTop: 12,
    justifyContent: 'flex-end',
  },
  actionText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
