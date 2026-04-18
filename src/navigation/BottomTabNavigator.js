import React, { useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { View, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';

import DashboardScreen from '../screens/DashboardScreen';
import ActivitiesScreen from '../screens/ActivitiesScreen';
import AlertsScreen from '../screens/AlertsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  const { colors } = useAppTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarIcon: ({ focused }) => {
          let iconName;
          let label;

          if (route.name === 'Dashboard') {
            iconName = 'dashboard';
            label = 'Dashboard';
          } else if (route.name === 'Activities') {
            iconName = 'directions-walk';
            label = 'Activity';
          } else if (route.name === 'Alerts') {
            iconName = 'notifications';
            label = 'Alerts';
          } else if (route.name === 'Settings') {
            iconName = 'settings';
            label = 'Settings';
          }

          return (
            <View style={focused ? styles.activeTabContainer : styles.tabContainer}>
              <Icon
                name={iconName}
                size={22}
                color={focused ? colors.onPrimaryContainer : colors.outline}
              />
              <Text
                style={focused ? styles.activeLabel : styles.inactiveLabel}
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      {/* <Tab.Screen name="Activities" component={ActivitiesScreen} /> */}
      {/* <Tab.Screen name="Alerts" component={AlertsScreen} /> */}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const getStyles = (colors) => StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    height: 72,
    position: 'absolute',
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainer,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    paddingHorizontal: 4,
  },
  tabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    minWidth: 64,
  },
  activeTabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 120,
    minHeight: 64,
  },
  activeLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.onPrimaryContainer,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  inactiveLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.outline,
    marginTop: 4,
    letterSpacing: 0.3,
  },
});
