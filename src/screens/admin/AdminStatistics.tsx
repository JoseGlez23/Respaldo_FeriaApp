import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { supabase } from "../../config/supabase";
import { BarChart, PieChart } from "react-native-chart-kit";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const { width } = Dimensions.get("window");

export default function AdminStatistics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any[]>([]);
  const [totals, setTotals] = useState({
    boletos: 0,
    ingresos: 0,
    usuarios: 0,
  });

  const fetchStatistics = async () => {
    setLoading(true);

    try {
      // 🟢 Obtener eventos
      const { data: eventos } = await supabase.from("eventos").select("id, titulo");

      // 🟡 Obtener reservas pagadas
      const { data: reservas } = await supabase
        .from("reservas")
        .select("evento_id, cantidad, precio_total, usuario_id, estado")
        .eq("estado", "pagado");

      // 🔢 Procesar estadísticas
      let totalBoletos = 0;
      let totalIngresos = 0;
      let usuariosSet = new Set();

      const statsPorEvento = eventos?.map((evento) => {
        const reservasEvento = reservas?.filter((r) => r.evento_id === evento.id);
        const boletosVendidos = reservasEvento?.reduce(
          (acc, r) => acc + (r.cantidad || 0),
          0
        );
        const ingresosTotales = reservasEvento?.reduce(
          (acc, r) => acc + (r.precio_total || 0),
          0
        );
        reservasEvento?.forEach((r) => usuariosSet.add(r.usuario_id));

        totalBoletos += boletosVendidos || 0;
        totalIngresos += ingresosTotales || 0;

        return {
          titulo: evento.titulo,
          boletosVendidos,
          ingresosTotales,
          usuarios: reservasEvento?.length || 0,
        };
      });

      setStats(statsPorEvento || []);
      setTotals({
        boletos: totalBoletos,
        ingresos: totalIngresos,
        usuarios: usuariosSet.size,
      });
    } catch (error) {
      console.error("❌ Error al cargar estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#ff6b6b" />
        <Text style={{ marginTop: 10, color: "#555" }}>Cargando estadísticas...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.header}>📊 Estadísticas Generales</Text>

      {/* 📦 Resumen General */}
      <View style={styles.summaryContainer}>
        <View style={styles.card}>
          <Icon name="ticket" size={30} color="#2563eb" />
          <Text style={styles.cardTitle}>Boletos Vendidos</Text>
          <Text style={styles.cardValue}>{totals.boletos}</Text>
        </View>
        <View style={styles.card}>
          <Icon name="cash" size={30} color="#10b981" />
          <Text style={styles.cardTitle}>Ingresos Totales</Text>
          <Text style={styles.cardValue}>
            ${totals.ingresos.toLocaleString("es-MX")}
          </Text>
        </View>
        <View style={styles.card}>
          <Icon name="account-group" size={30} color="#f59e0b" />
          <Text style={styles.cardTitle}>Usuarios</Text>
          <Text style={styles.cardValue}>{totals.usuarios}</Text>
        </View>
      </View>

      {/* 📊 Gráfica de boletos vendidos */}
      <Text style={styles.sectionTitle}>🎟️ Boletos Vendidos por Evento</Text>
      <BarChart
        data={{
          labels: stats.map((s) => s.titulo),
          datasets: [{ data: stats.map((s) => s.boletosVendidos) }],
        }}
        width={width * 0.9}
        height={250}
        chartConfig={chartConfig}
        verticalLabelRotation={30}
        style={styles.chart}
      />

      {/* 💰 Gráfica de ingresos */}
      <Text style={styles.sectionTitle}>💰 Ingresos por Evento</Text>
      <BarChart
        data={{
          labels: stats.map((s) => s.titulo),
          datasets: [{ data: stats.map((s) => s.ingresosTotales) }],
        }}
        width={width * 0.9}
        height={250}
        chartConfig={chartConfig}
        verticalLabelRotation={30}
        style={styles.chart}
      />

      {/* 🧑‍💻 Gráfica de usuarios */}
      <Text style={styles.sectionTitle}>👤 Usuarios por Evento</Text>
      <PieChart
        data={stats.map((s, index) => ({
          name: s.titulo,
          population: s.usuarios,
          color: chartColors[index % chartColors.length],
          legendFontColor: "#333",
          legendFontSize: 14,
        }))}
        width={width * 0.9}
        height={260}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        style={styles.chart}
      />

      <TouchableOpacity style={styles.refreshButton} onPress={fetchStatistics}>
        <Icon name="refresh" size={20} color="#fff" />
        <Text style={styles.refreshText}>Actualizar Datos</Text>
      </TouchableOpacity>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
  style: { borderRadius: 16 },
  propsForDots: { r: "5", strokeWidth: "2", stroke: "#2563eb" },
};

const chartColors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb", padding: 20 },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#111",
  },
  summaryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 14,
    marginTop: 10,
    color: "#555",
    fontWeight: "600",
  },
  cardValue: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 4,
    color: "#111",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 15,
    textAlign: "center",
    color: "#111",
  },
  chart: { borderRadius: 16, marginVertical: 8, alignSelf: "center" },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 30,
    alignSelf: "center",
  },
  refreshText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 8,
  },
});
