import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated,
  Easing,
  Dimensions,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { supabase } from "../../config/supabase";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function AdminDashboard() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState({
    eventosActivos: 0,
    boletosVendidos: 0,
    ingresosTotales: 0,
    usuariosRegistrados: 0,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 📊 Cargar estadísticas desde Supabase
  const fetchDashboardData = async () => {
    setLoading(true);

    try {
      const { count: eventosCount } = await supabase
        .from("eventos")
        .select("*", { count: "exact", head: true });

      const { data: reservas } = await supabase
        .from("reservas")
        .select("cantidad, precio_total, estado")
        .eq("estado", "pagado");

      const boletosVendidos =
        reservas?.reduce((acc, r) => acc + (r.cantidad || 0), 0) || 0;

      const ingresosTotales =
        reservas?.reduce((acc, r) => acc + (r.precio_total || 0), 0) || 0;

      const { count: usuariosCount } = await supabase
        .from("usuario")
        .select("*", { count: "exact", head: true });

      setStats({
        eventosActivos: eventosCount || 0,
        boletosVendidos,
        ingresosTotales,
        usuariosRegistrados: usuariosCount || 0,
      });
    } catch (err) {
      console.error("❌ Error al cargar estadísticas:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const StatCard = ({
    icon,
    title,
    value,
    color,
  }: {
    icon: string;
    title: string;
    value: string | number;
    color: string;
  }) => (
    <Animated.View
      style={[styles.card, { borderLeftColor: color, opacity: fadeAnim }]}
    >
      <View style={styles.cardIconContainer}>
        <Icon name={icon} size={40} color={color} />
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={[styles.cardValue, { color }]}>{value}</Text>
      </View>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fb" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ✅ HEADER estilo perfil */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Panel de Control</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#333"
            colors={["#000"]}
          />
        }
      >
        <StatCard
          icon="calendar-check"
          title="Eventos Activos"
          value={stats.eventosActivos}
          color="#2563eb"
        />

        <StatCard
          icon="ticket-confirmation"
          title="Boletos Vendidos"
          value={stats.boletosVendidos}
          color="#10b981"
        />

        <StatCard
          icon="cash-multiple"
          title="Ingresos Totales"
          value={`$${stats.ingresosTotales.toLocaleString("es-MX")} MXN`}
          color="#f59e0b"
        />

        <StatCard
          icon="account-group"
          title="Usuarios Registrados"
          value={stats.usuariosRegistrados}
          color="#ef4444"
        />

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },
  placeholder: {
    width: 26,
  },
  container: {
    flex: 1,
    backgroundColor: "#f8f9fb",
    padding: 20,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  cardIconContainer: {
    width: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flex: 1,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    color: "#555",
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 26,
    fontWeight: "bold",
  },
});
