import React from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { ThemeProvider } from "./src/context/ThemeContext";
import { FavoritesProvider } from "./src/context/FavoritesContext";
import { PurchaseProvider } from "./src/context/PurchaseContext";
import { AuthProvider } from "./src/context/AuthContext"; // ✅ Nuevo

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider> {/* ✅ AuthProvider debe envolver todo */}
        <ThemeProvider>
          <FavoritesProvider>
            <PurchaseProvider>
              <AppNavigator />
            </PurchaseProvider>
          </FavoritesProvider>
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}