import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppTheme } from '../theme/ThemeProvider';

export default function SettingsScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(colors, isDark), [colors, isDark]);

  const [voiceEnabled, setVoiceEnabled] = React.useState(true);
  const [hapticEnabled, setHapticEnabled] = React.useState(true);

  const settingSections = [
    {
      title: "Account",
      items: [
        { icon: "person", label: "Profile Information", type: "link" },
        { icon: "emergency", label: "Emergency Contacts", type: "link", value: "2 Added" },
        { icon: "bluetooth", label: "Paired Devices", type: "link", value: "GenStep Stick" },
      ]
    }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {settingSections.map((section, sIdx) => (
          <View key={sIdx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, iIdx) => (
                <View key={iIdx}>
                  <TouchableOpacity style={styles.settingItem} activeOpacity={item.type === 'link' ? 0.7 : 1}>
                    <View style={styles.settingLeft}>
                      <View style={styles.iconBox}>
                        <Icon name={item.icon} size={20} color={colors.primary} />
                      </View>
                      <Text style={styles.settingLabel}>{item.label}</Text>
                    </View>
                    
                    <View style={styles.settingRight}>
                      {item.type === 'toggle' ? (
                        <Switch
                          trackColor={{ false: colors.surfaceContainerHigh, true: colors.primary }}
                          thumbColor={colors.onPrimary}
                          onValueChange={item.setValue}
                          value={item.value}
                        />
                      ) : (
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                          {item.value && <Text style={styles.settingValue}>{item.value}</Text>}
                          <Icon name="chevron-right" size={20} color={colors.outline} />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                  {iIdx < section.items.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={() => navigation.replace('Registration')}
        >
          <Icon name="logout" size={20} color={colors.error || '#ba1a1a'} />
          <Text style={styles.logoutText}>Disconnect Device</Text>
        </TouchableOpacity>

        <View style={{height: 100}} />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors, isDark) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
  },
  header: {
    padding: 24,
    paddingBottom: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
  },
  scrollContent: {
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 8,
  },
  sectionCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.onSurface,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 14,
    color: colors.outline,
    marginRight: 8,
  },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceContainer,
    marginLeft: 68,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.error || '#ffdad6',
    marginTop: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.error || '#ba1a1a',
    marginLeft: 8,
  },
});
