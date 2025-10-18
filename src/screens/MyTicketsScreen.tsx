import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Animated,
  Easing,
  Platform,
  StatusBar,
  Image,
  Modal,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { supabase } from "../config/supabase";
import { useAuth } from "../context/AuthContext";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import QRCode from "react-native-qrcode-svg";

export default function MyTicketsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<"reservados" | "pagados">("reservados");
  const [reservas, setReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [showQR, setShowQR] = useState(false);

  const rotateAnim = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  // 🌀 Animación de entrada
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  // 🕐 Calcular tiempo restante
  const calcularTiempoRestante = (fechaExpiracion: string) => {
    const expiracion = new Date(fechaExpiracion).getTime();
    const ahora = new Date().getTime();
    const diferencia = expiracion - ahora;
    if (diferencia <= 0) return "Expirado";

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    return `${dias}d ${horas}h ${minutos}m`;
  };

  // 📦 Obtener reservas desde Supabase
  const fetchReservas = async () => {
    if (!user?.id) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("reservas")
      .select(
        `
        id,
        tipo_boleto,
        cantidad,
        precio_total,
        estado,
        fecha_reserva,
        fecha_expiracion,
        detalle_boletos,
        qr_usado,
        qr_code,
        archivado,
        eventos (
          id,
          titulo,
          lugar,
          fecha,
          hora,
          imagen_url
        )
      `
      )
      .eq("usuario_id", user.id)
      .eq("archivado", false)
      .order("fecha_reserva", { ascending: false });

    if (!error) setReservas(data || []);
    setLoading(false);
  };

  // 🔁 Realtime + refresco si venimos del pago
  useEffect(() => {
    if (!user?.id) return;

    fetchReservas();

    const channel = supabase
      .channel("reservas-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservas", filter: `usuario_id=eq.${user.id}` },
        (payload) => {
          console.log("📡 Cambio detectado:", payload);
          fetchReservas();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // 🔁 Refrescar si venimos desde TicketDetailScreen después del pago
  useEffect(() => {
    if (route.params?.refresh) {
      console.log("🔄 Refrescando reservas tras pago...");
      fetchReservas();
      setActiveTab("pagados");
    }
  }, [route.params?.refresh]);

  // Filtrar por estado
  const filtrados = reservas.filter((r) =>
    activeTab === "reservados" ? r.estado === "reservado" : r.estado === "pagado"
  );

  // 🔄 Botón de refresh manual
  const handleRefresh = async () => {
    Animated.timing(rotateAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
      easing: Easing.linear,
    }).start(() => rotateAnim.setValue(0));
    await fetchReservas();
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // 📲 Mostrar QR
  const handleShowQR = (boleto: any) => {
    setSelectedTicket(boleto);
    setShowQR(true);
  };

  // 🗑️ Archivar boleto pagado
  const handleArchiveTicket = async (id: string) => {
    Alert.alert(
      "Archivar boleto",
      "¿Estás seguro de eliminar este boleto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Archivar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("reservas")
              .update({ archivado: true })
              .eq("id", id);
            if (!error) fetchReservas();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar backgroundColor={colors.background} barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          { backgroundColor: colors.background, borderBottomColor: colors.border, opacity: headerAnim },
        ]}
      >
        {/* ✅ Botón corregido: va directo a Home */}
        <TouchableOpacity onPress={() => navigation.navigate("Home")} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>Mis Boletos</Text>
        <View style={{ width: 24 }} />
      </Animated.View>

      {/* Tabs */}
      <View style={[styles.tabContainer, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "reservados" && [styles.tabActive, { borderBottomColor: colors.accent }]]}
          onPress={() => setActiveTab("reservados")}
        >
          <Text
            style={[
              styles.tabText,
              { color: colors.text },
              activeTab === "reservados" && [styles.tabTextActive, { color: colors.accent }],
            ]}
          >
            Reservados
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "pagados" && [styles.tabActive, { borderBottomColor: colors.accent }]]}
          onPress={() => setActiveTab("pagados")}
        >
          <Text
            style={[
              styles.tabText,
              { color: colors.text },
              activeTab === "pagados" && [styles.tabTextActive, { color: colors.accent }],
            ]}
          >
            Pagados
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista */}
      <Animated.ScrollView contentContainerStyle={styles.listContainer}>
        {loading ? (
          <Text style={[styles.loadingText, { color: colors.text }]}>Cargando boletos...</Text>
        ) : filtrados.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No hay boletos en esta sección.</Text>
        ) : (
          filtrados.map((boleto) => {
            let detalle = { general: 0, plata: 0, vip: 0 };
            try {
              if (boleto.detalle_boletos) detalle = JSON.parse(boleto.detalle_boletos);
            } catch {}

            return (
              <View key={boleto.id} style={[styles.ticketCard, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    if (boleto.estado === "pagado") {
                      handleShowQR(boleto);
                    } else {
                      navigation.navigate("TicketDetail", {
                        reserva: { ...boleto, detalle_boletos: JSON.stringify(detalle) },
                      });
                    }
                  }}
                >
                  {boleto.eventos?.imagen_url ? (
                    <Image source={{ uri: boleto.eventos.imagen_url }} style={styles.eventImage} />
                  ) : (
                    <View style={[styles.noImage, { backgroundColor: colors.border }]}>
                      <Text style={[styles.noImageText, { color: colors.textSecondary }]}>Sin imagen</Text>
                    </View>
                  )}

                  <Text style={[styles.eventTitle, { color: colors.text }]}>{boleto.eventos?.titulo}</Text>

                  <View style={styles.infoRow}>
                    <Icon name="location-on" size={16} color={colors.textSecondary} />
                    <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>{boleto.eventos?.lugar}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Icon name="calendar-today" size={16} color={colors.textSecondary} />
                    <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>
                      {boleto.eventos?.fecha} - {boleto.eventos?.hora}
                    </Text>
                  </View>

                  <Text style={[styles.totalPrice, { color: colors.text }]}>Total: ${boleto.precio_total} MXN</Text>

                  {boleto.estado === "reservado" && (
                    <View style={styles.infoRow}>
                      <Icon name="access-time" size={16} color={colors.error} />
                      <Text style={[styles.countdown, { color: colors.error }]}>
                        Tiempo restante: {calcularTiempoRestante(boleto.fecha_expiracion)}
                      </Text>
                    </View>
                  )}

                  {boleto.estado === "pagado" && (
                    <>
                      <View style={styles.infoRow}>
                        <Icon name="check-circle" size={16} color={colors.success} />
                        <Text style={[styles.estado, { color: colors.success }]}>Pagado</Text>
                      </View>

                      <Text
                        style={{
                          fontSize: 14,
                          marginTop: 4,
                          color: boleto.qr_usado ? colors.error : colors.success,
                          fontWeight: "600",
                        }}
                      >
                        {boleto.qr_usado ? "🎟️ Boleto usado" : "🟢 Boleto sin uso"}
                      </Text>

                      <TouchableOpacity
                        style={[styles.deleteButton, { backgroundColor: colors.error }]}
                        onPress={() => handleArchiveTicket(boleto.id)}
                      >
                        <Icon name="delete" size={22} color="#fff" />
                      </TouchableOpacity>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </Animated.ScrollView>

      {/* 🔄 Botón de refresh */}
      <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
        <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
          <Icon name="refresh" size={28} color="#fff" />
        </Animated.View>
      </TouchableOpacity>

      {/* Modal QR */}
      <Modal visible={showQR} transparent animationType="slide" onRequestClose={() => setShowQR(false)}>
        <View style={[styles.qrModalContainer, { backgroundColor: colors.overlay }]}>
          <View style={[styles.qrModal, { backgroundColor: colors.card }]}>
            <Text style={[styles.qrTitle, { color: colors.text }]}>Boleto Pagado</Text>
            {selectedTicket && (
              <>
                <QRCode
                  value={`http://192.168.1.135:3001/qr-verify/${selectedTicket.qr_code}`}
                  size={220}
                />
              </>
            )}
            <TouchableOpacity
              style={[styles.closeQRButton, { backgroundColor: colors.accent }]}
              onPress={() => setShowQR(false)}
            >
              <Text style={styles.closeQRText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 8,
    height: 50,
    borderBottomWidth: 1,
    marginTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: "bold", textAlign: "center", flex: 1 },
  tabContainer: { flexDirection: "row", justifyContent: "space-around", borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 10 },
  tabActive: { borderBottomWidth: 2 },
  tabText: { textAlign: "center", fontSize: 16 },
  tabTextActive: { fontWeight: "bold" },
  listContainer: { padding: 14, paddingBottom: 100 },
  ticketCard: { borderRadius: 12, padding: 14, marginBottom: 14, elevation: 2 },
  eventImage: { width: "100%", height: 180, borderRadius: 12, marginBottom: 10 },
  noImage: { width: "100%", height: 180, justifyContent: "center", alignItems: "center", borderRadius: 12, marginBottom: 10 },
  noImageText: { fontSize: 14 },
  eventTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 4, gap: 6 },
  eventInfo: { fontSize: 14 },
  countdown: { fontSize: 14 },
  totalPrice: { fontSize: 16, fontWeight: "bold", marginTop: 6 },
  estado: { fontSize: 16, fontWeight: "bold" },
  deleteButton: { position: "absolute", bottom: 14, right: 14, borderRadius: 50, padding: 10, elevation: 3 },
  emptyText: { textAlign: "center", marginTop: 50, fontSize: 16 },
  loadingText: { textAlign: "center", marginTop: 50, fontSize: 16 },
  qrModalContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  qrModal: { borderRadius: 20, padding: 25, width: "85%", alignItems: "center" },
  qrTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  closeQRButton: { marginTop: 20, paddingVertical: 10, paddingHorizontal: 40, borderRadius: 10 },
  closeQRText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  refreshButton: { position: "absolute", bottom: 30, right: 25, backgroundColor: "#2563eb", width: 60, height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center", elevation: 6 },
});
