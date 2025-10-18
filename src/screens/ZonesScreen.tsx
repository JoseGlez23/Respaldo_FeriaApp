import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
  SafeAreaView,
  Alert,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../config/supabase";
import { useAuth } from "../context/AuthContext";

const { width } = Dimensions.get("window");

export default function ZonesScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { event } = route.params || {};
  const { colors, isDark } = useTheme();
  const { user } = useAuth();

  // 🎟️ Estado de boletos
  const [tickets, setTickets] = useState({ vip: 0, plata: 0, general: 0 });

  // 💸 Precios fijos
  const prices = { vip: 1500, plata: 800, general: 400 };
  const totalTickets = tickets.vip + tickets.plata + tickets.general;

  // 🧮 Calcular subtotal y total con servicio
  const subtotal = useMemo(
    () =>
      tickets.vip * prices.vip +
      tickets.plata * prices.plata +
      tickets.general * prices.general,
    [tickets]
  );

  const serviceFee = totalTickets > 0 ? 50 : 0;
  const totalPrice = subtotal + serviceFee;

  // 🪄 Animaciones
  const headerAnim = useRef(new Animated.Value(0)).current;
  const eventAnim = useRef(new Animated.Value(0)).current;
  const ticketsAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(eventAnim, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(ticketsAnim, { toValue: 1, duration: 600, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(buttonAnim, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.elastic(1) }),
    ]).start();
  }, []);

  // ➕➖ Controlar cantidad (máximo 5)
  const handleQuantityChange = (type, delta) => {
    setTickets((prev) => {
      const newTotal = prev.vip + prev.plata + prev.general + delta;
      if (newTotal > 5) {
        Alert.alert("Límite alcanzado", "Solo puedes reservar hasta 5 boletos en total.");
        return prev;
      }
      return {
        ...prev,
        [type]: Math.max(0, prev[type] + delta),
      };
    });
  };

  // 📥 Guardar reserva
  const handleReservation = async () => {
    if (!user?.id) {
      Alert.alert("Error", "Debes iniciar sesión para reservar boletos.");
      return;
    }

    if (totalTickets === 0) {
      Alert.alert("Atención", "Selecciona al menos un boleto para continuar.");
      return;
    }

    const tipoSeleccionado = Object.keys(tickets).filter(
      (t) => tickets[t] > 0
    );

    const tipoBoleto = tipoSeleccionado.length > 1 ? "multiple" : tipoSeleccionado[0];
    const detalle_boletos = JSON.stringify(
      Object.fromEntries(Object.entries(tickets).filter(([_, cantidad]) => cantidad > 0))
    );

    const fechaReserva = new Date();
    const fechaExpiracion = new Date(fechaReserva.getTime() + 48 * 60 * 60 * 1000);

    const { data, error } = await supabase.from("reservas").insert([
      {
        usuario_id: user.id,
        evento_id: event?.id,
        tipo_boleto: tipoBoleto,
        detalle_boletos,
        cantidad: totalTickets,
        precio_total: totalPrice,
        estado: "reservado",
        fecha_reserva: fechaReserva.toISOString(),
        fecha_expiracion: fechaExpiracion.toISOString(),
      },
    ]).select();

    if (error) {
      console.error("❌ Error al guardar reserva:", error);
      Alert.alert("Error", "No se pudo guardar la reserva.");
      return;
    }

    console.log("✅ Reserva creada:", data);
    Alert.alert("🎟️ Reserva exitosa", "Tus boletos han sido reservados.");
    navigation.navigate("MyTickets");
  };

  const buttonText =
    totalTickets === 0
      ? "Selecciona tus boletos"
      : `Reservar ${totalTickets} boleto(s) – $${totalPrice} MXN\n(incluye $${serviceFee} de servicio)`;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background, paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0 }]}>
      <StatusBar translucent barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.header} />

      {/* 🔙 Header */}
      <Animated.View style={[styles.header, { backgroundColor: colors.header, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Seleccionar Boletos</Text>
        <View style={{ width: 26 }} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 15 }}
        stickyHeaderIndices={[0]}
      >
        {/* 🖼️ Evento */}
        <Animated.View style={[styles.card, { backgroundColor: colors.card }]}>
          <Image
            source={event?.imagen_url ? { uri: event.imagen_url } : require("../../assets/placeholder.png")}
            style={styles.eventImage}
            resizeMode="cover"
          />
          <View style={styles.eventInfo}>
            <Text style={[styles.eventTitle, { color: colors.text }]}>{event?.titulo || "Evento"}</Text>
            <Text style={[styles.eventDetail, { color: colors.textSecondary }]}>📅 {event?.fecha}</Text>
            <Text style={[styles.eventDetail, { color: colors.textSecondary }]}>📍 {event?.lugar}</Text>
          </View>
        </Animated.View>

        {/* 🎟️ Boletos */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Boletos</Text>

        {["vip", "plata", "general"].map((type) => (
          <View key={type} style={[styles.ticketCard, { backgroundColor: colors.card }]}>
            <View style={styles.ticketHeader}>
              <Text style={[styles.ticketTitle, { color: colors.text }]}>
                {type === "vip" ? "Boleto VIP" : type === "plata" ? "Boleto Plata" : "Boleto General"}
              </Text>
              <Text style={[styles.ticketPrice, { color: "#e63946" }]}>${prices[type]}</Text>
            </View>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={[styles.counterButton, { backgroundColor: colors.border }]}
                onPress={() => handleQuantityChange(type, -1)}
              >
                <Text style={[styles.counterText, { color: colors.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.counterValue, { color: colors.text }]}>{tickets[type]}</Text>
              <TouchableOpacity
                style={[styles.counterButton, { backgroundColor: colors.border }]}
                onPress={() => handleQuantityChange(type, 1)}
              >
                <Text style={[styles.counterText, { color: colors.text }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* 🪙 Botón de reservar */}
      <Animated.View style={styles.reserveButton}>
        <TouchableOpacity
          style={[styles.reserveTouchable, { backgroundColor: totalTickets > 0 ? colors.accent : colors.border }]}
          activeOpacity={0.8}
          disabled={totalTickets === 0}
          onPress={handleReservation}
        >
          <Text style={[styles.reserveText, { color: colors.buttonText }]}>{buttonText}</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: width * 0.05,
    paddingVertical: width * 0.04,
    borderBottomWidth: 1,
    elevation: 3,
  },
  headerTitle: { fontSize: width * 0.045, fontWeight: "bold" },
  card: { marginHorizontal: width * 0.05, borderRadius: 12, overflow: "hidden", marginTop: 15, marginBottom: 20, elevation: 3 },
  eventImage: { width: "100%", height: width * 0.45 },
  eventInfo: { padding: width * 0.04 },
  eventTitle: { fontSize: width * 0.05, fontWeight: "bold" },
  eventDetail: { fontSize: width * 0.035, marginTop: 4 },
  sectionTitle: { fontSize: width * 0.045, fontWeight: "bold", marginLeft: width * 0.05, marginBottom: 10 },
  ticketCard: { marginHorizontal: width * 0.05, borderRadius: 12, padding: width * 0.04, marginBottom: 15, elevation: 2 },
  ticketHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ticketTitle: { fontSize: width * 0.04, fontWeight: "bold" },
  ticketPrice: { fontSize: width * 0.045, fontWeight: "bold" },
  counterContainer: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", marginTop: 10 },
  counterButton: { width: width * 0.08, height: width * 0.08, borderRadius: 50, alignItems: "center", justifyContent: "center", marginHorizontal: 8 },
  counterText: { fontSize: width * 0.05, fontWeight: "bold" },
  counterValue: { fontSize: width * 0.04, fontWeight: "bold" },
  reserveButton: { position: "absolute", bottom: 0, left: 0, right: 0 },
  reserveTouchable: { paddingVertical: width * 0.04, alignItems: "center" },
  reserveText: { fontSize: width * 0.045, fontWeight: "bold", textAlign: "center" },
});
