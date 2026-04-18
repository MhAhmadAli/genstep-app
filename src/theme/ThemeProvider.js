import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';

const lightColors = {
  primary: "#004d64",
  onPrimary: "#ffffff",
  primaryContainer: "#bee9ff", // Lighter container
  onPrimaryContainer: "#001f2a",
  secondary: "#1b6d24",
  onSecondary: "#ffffff",
  secondaryContainer: "#a3f69c",
  onSecondaryContainer: "#002204",
  tertiary: "#92000e",
  onTertiary: "#ffffff",
  tertiaryContainer: "#ffdad6",
  onTertiaryContainer: "#410003",
  background: "#f8f9fa",
  onBackground: "#191c1d",
  surface: "#f8f9fa",
  onSurface: "#191c1d",
  surfaceVariant: "#e1e3e4",
  onSurfaceVariant: "#3f484d",
  outline: "#70787e",
  surfaceContainerHighest: "#e1e3e4",
  surfaceContainerHigh: "#e7e8e9",
  surfaceContainer: "#edeeef",
  surfaceContainerLow: "#f3f4f5",
  surfaceContainerLowest: "#ffffff",
  inverseSurface: "#2e3132",
  inverseOnSurface: "#f0f1f2",
  inversePrimary: "#87d0f2",
};

const darkColors = {
  primary: "#87d0f2", // Inverse primary from light
  onPrimary: "#003547",
  primaryContainer: "#004d64", // Standard primary acts as container in dark
  onPrimaryContainer: "#bee9ff",
  secondary: "#88d982", // Secondary fixed dim
  onSecondary: "#00390f",
  secondaryContainer: "#1b6d24",
  onSecondaryContainer: "#a3f69c",
  tertiary: "#ffb4ac",
  onTertiary: "#690005",
  tertiaryContainer: "#93000a",
  onTertiaryContainer: "#ffdad6",
  background: "#191c1d",
  onBackground: "#e1e3e4",
  surface: "#101415",
  onSurface: "#e1e3e4",
  surfaceVariant: "#3f484d",
  onSurfaceVariant: "#bfc8cd",
  outline: "#8a9296",
  surfaceContainerHighest: "#333536",
  surfaceContainerHigh: "#282a2b",
  surfaceContainer: "#1d2021",
  surfaceContainerLow: "#191c1d",
  surfaceContainerLowest: "#0f1112",
  inverseSurface: "#e1e3e4",
  inverseOnSurface: "#2e3132",
  inversePrimary: "#006684",
};

export const fonts = {
  headline: "Manrope",
  body: "Lexend",
  label: "Lexend",
};

export const ThemeContext = createContext({
  isDark: false,
  colors: lightColors,
  fonts,
});

export const ThemeProvider = ({ children }) => {
  const scheme = useColorScheme();
  const [isDark, setIsDark] = useState(scheme === 'dark');

  useEffect(() => {
    setIsDark(scheme === 'dark');
  }, [scheme]);

  const themeVars = {
    isDark,
    colors: isDark ? darkColors : lightColors,
    fonts,
  };

  return (
    <ThemeContext.Provider value={themeVars}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => useContext(ThemeContext);
