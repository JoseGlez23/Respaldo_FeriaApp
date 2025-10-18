import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { View, Text, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";

// 📱 Pantallas del usuario
import HomeScreen from "../screens/HomeScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import EventDetailScreen from "../screens/EventDetailScreen";
import EventSearchScreen from "../screens/EventSearchScreen";
import ZonesScreen from "../screens/ZonesScreen";
import PaymentScreen from "../screens/PaymentScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import ProfileScreen from "../screens/ProfileScreen";
import MyTicketsScreen from "../screens/MyTicketsScreen";
import TicketDetailScreen from "../screens/TicketDetailScreen";

// 👨‍💻 Pantallas del administrador
import AdminEventList from "../screens/admin/AdminEventList";
import AdminEditEvent from "../screens/admin/AdminEditEvent";
import AdminAddEvent from "../screens/admin/AdminAddEvent";
import AdminDashboard from "../screens/admin/AdminDashboard";
import AdminSettings from "../screens/admin/AdminSettings";


const Stack = createStackNavigator();

/* ======================
    👤 USUARIO NORMAL
====================== */
const UserStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: "#ffffff" },
    }}
  >
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="EventSearch" component={EventSearchScreen} />
    <Stack.Screen name="EventDetail" component={EventDetailScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Zones" component={ZonesScreen} />
    <Stack.Screen name="Payment" component={PaymentScreen} />
    <Stack.Screen name="Favorites" component={FavoritesScreen} />
    <Stack.Screen name="MyTickets" component={MyTicketsScreen} />
    <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />


  </Stack.Navigator>
);

/* ======================
    👨‍💻 ADMINISTRADOR
====================== */
const AdminStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: "#ffffff" },
    }}
  >
    <Stack.Screen name="AdminEventList" component={AdminEventList} />
    <Stack.Screen name="AdminAddEvent" component={AdminAddEvent} />
    <Stack.Screen name="AdminEditEvent" component={AdminEditEvent} />
    <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
    <Stack.Screen name="AdminSettings" component={AdminSettings} />
  </Stack.Navigator>
);

/* ======================
    🔒 USUARIO SIN LOGIN
====================== */
const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: "#ffffff" },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

/* ======================
    ⏳ PANTALLA DE CARGA
====================== */
const LoadingScreen = () => (
  <View
    style={{
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#ffffff",
    }}
  >
    <ActivityIndicator size="large" color="#ff6b6b" />
    <Text style={{ marginTop: 10, color: "#333" }}>Cargando...</Text>
  </View>
);

/* ======================
    🚀 NAVEGADOR PRINCIPAL
====================== */
export default function AppNavigator() {
  const { user, loading, isAdmin } = useAuth();

  // Mientras Supabase verifica sesión
  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {/* Si no hay sesión */}
      {!user ? (
        <AuthStack />
      ) : isAdmin ? (
        // 👨‍💻 Muestra el stack de administración
        <AdminStack />
      ) : (
        // 👤 Muestra el stack del usuario normal
        <UserStack />
      )}
    </NavigationContainer>
  );
}
