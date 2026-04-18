import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../theme/ThemeProvider';

export default function ActivitiesScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const activities = [
    { date: "Today", duration: "45 min", metric: "1.2k steps", location: "Park Navigation" },
    { date: "Yesterday", duration: "1h 12m", metric: "3.4k steps", location: "Grocery Store & Home" },
    { date: "Oct 12", duration: "30 min", metric: "800 steps", location: "Neighborhood Walk" },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Activity Log</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Weekly Progress</Text>
          <View style={styles.chartPlaceholder}>
            {/* Simple mock chart bars */}
            {[40, 70, 45, 90, 60, 30, 80].map((height, i) => (
              <View key={i} style={styles.barColumn}>
                <View style={[styles.bar, { height: height, backgroundColor: i === 3 ? colors.primary : colors.surfaceContainerHigh }]} />
                <Text style={styles.dayText}>{['M','T','W','T','F','S','S'][i]}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Routes</Text>

        {activities.map((act, idx) => (
          <View key={idx} style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Icon name="route" size={24} color={colors.primary} />
            </View>
            <View style={styles.activityDetails}>
              <Text style={styles.activityLoc}>{act.location}</Text>
              <View style={styles.activityMeta}>
                <Text style={styles.metaText}>{act.date}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaText}>{act.duration}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaText}>{act.metric}</Text>
              </View>
            </View>
          </View>
        ))}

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
  summaryCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.2 : 0.05,
    shadowRadius: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginBottom: 24,
  },
  chartPlaceholder: {
    height: 140,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  barColumn: {
    alignItems: 'center',
  },
  bar: {
    width: 24,
    borderRadius: 4,
    marginBottom: 12,
  },
  dayText: {
    fontSize: 12,
    color: colors.outline,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginBottom: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  activityDetails: {
    flex: 1,
  },
  activityLoc: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
    marginBottom: 4,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: colors.outline,
  },
  metaDot: {
    fontSize: 13,
    color: colors.outline,
    marginHorizontal: 6,
  },
});
