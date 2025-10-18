import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";

interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  accent: string;
  border: string;
  error: string;
  success: string;
  overlay: string;
  header: string;
  inputBackground: string;
  inputText: string;
  buttonText: string;
}

interface Theme {
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
}

const lightColors: ThemeColors = {
  background: "#ffffff",
  card: "#f8f9fa",
  text: "#333333",
  textSecondary: "#666666",
  accent: "#E74C3C",
  border: "#e0e0e0",
  error: "#dc3545",
  success: "#28a745",
  overlay: "rgba(255,255,255,0.85)",
  header: "#ffffff",
  inputBackground: "rgba(255,255,255,0.95)",
  inputText: "#000000",
  buttonText: "#ffffff",
};

const darkColors: ThemeColors = {
  background: "#121212",
  card: "#1e1e1e",
  text: "#ffffff",
  textSecondary: "#cccccc",
  accent: "#FF6B6B",
  border: "#333333",
  error: "#ff6b6b",
  success: "#51cf66",
  overlay: "rgba(0,0,0,0.75)",
  header: "#1e1e1e",
  inputBackground: "rgba(30,30,30,0.95)",
  inputText: "#ffffff",
  buttonText: "#ffffff",
};

const ThemeContext = createContext<Theme | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === "dark");

  useEffect(() => {
    setIsDark(systemColorScheme === "dark");
  }, [systemColorScheme]);

  const toggleTheme = () => setIsDark(!isDark);

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};