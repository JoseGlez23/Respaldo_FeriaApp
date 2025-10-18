import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Platform,
  Linking,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { supabase } from "../config/supabase";
import { useTheme } from "../context/ThemeContext";

export default function TicketDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const { reserva } = route.params as any;
  const [loading, setLoading] = useState(false);

  if (!reserva) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>No se encontró la reserva.</Text>
      </View>
    );
  }

  let detalle: any = { vip: 0, plata: 0, general: 0 };
  try {
    detalle =
      typeof reserva.detalle_boletos === "string"
        ? JSON.parse(reserva.detalle_boletos)
        : reserva.detalle_boletos || detalle;
  } catch {
    detalle = { vip: 0, plata: 0, general: 0 };
  }

  const handleCancel = () => {
    Alert.alert("Cancelar boleto", "¿Estás seguro de cancelar esta reserva?", [
      { text: "No", style: "cancel" },
      {
        text: "Sí, cancelar",
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          await supabase.from("reservas").update({ estado: "cancelado" }).eq("id", reserva.id);
          setLoading(false);
          Alert.alert("Reserva cancelada", "Tu boleto ha sido cancelado.");
          navigation.goBack();
        },
      },
    ]);
  };

  // 💳 Pagar con Stripe
  const handlePayment = async () => {
    Alert.alert("Confirmar pago", "Serás redirigido a Stripe para completar el pago.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Pagar",
        onPress: async () => {
          setLoading(true);
          try {
            const response = await fetch("http://192.168.1.135:3001/create-checkout-session", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reservaId: reserva.id }),
            });
            const data = await response.json();
            if (!data.url) {
              Alert.alert("Error", data.error || "No se pudo iniciar el pago.");
              return;
            }
            await Linking.openURL(data.url);

            // ⏱️ Redirigir a Mis Boletos con refresh
            setTimeout(() => {
              navigation.reset({
                index: 0,
                routes: [{ name: "MyTickets", params: { refresh: true } }],
              });
            }, 4000);
          } catch (err) {
            console.error("❌ Error al procesar el pago:", err);
            Alert.alert("Error", "No se pudo conectar con el servidor.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar backgroundColor={colors.background} barStyle={isDark ? "light-content" : "dark-content"} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Detalles del Boleto</Text>
        </View>

        {reserva.eventos?.imagen_url && (
          <Image source={{ uri: reserva.eventos.imagen_url }} style={styles.eventImage} resizeMode="cover" />
        )}

        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.eventTitle, { color: colors.text }]}>{reserva.eventos?.titulo || "Evento"}</Text>
          <View style={styles.infoRow}>
            <Icon name="location-on" size={18} color={colors.textSecondary} />
            <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>{reserva.eventos?.lugar}</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="calendar-today" size={18} color={colors.textSecondary} />
            <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>
              {reserva.eventos?.fecha} - {reserva.eventos?.hora}
            </Text>
          </View>
        </View>

        <View style={[styles.ticketCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Boletos adquiridos</Text>
          <Text style={[styles.ticketText, { color: colors.text }]}>General: {String(detalle.general)}</Text>
          <Text style={[styles.ticketText, { color: colors.text }]}>Plata: {String(detalle.plata)}</Text>
          <Text style={[styles.ticketText, { color: colors.text }]}>VIP: {String(detalle.vip)}</Text>
          <Text style={[styles.priceTotal, { color: colors.text }]}>
            Total: ${String(reserva.precio_total || 0)} MXN
          </Text>
        </View>

        {reserva.estado === "reservado" && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.payButton, { backgroundColor: colors.success }]}
              onPress={handlePayment}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Pagar</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.cancelButton, { backgroundColor: colors.error }]}
              onPress={handleCancel}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 50 },
  scroll: { padding: 20, paddingBottom: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 15 },
  backButton: { padding: 5 },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", flex: 1 },
  eventImage: { width: "100%", height: 220, borderRadius: 12, marginBottom: 20 },
  infoCard: { borderRadius: 12, padding: 16, marginBottom: 20, elevation: 2 },
  eventTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  eventInfo: { fontSize: 16, marginLeft: 8 },
  ticketCard: { borderRadius: 12, padding: 16, marginBottom: 25, elevation: 2 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  ticketText: { fontSize: 16, marginBottom: 6 },
  priceTotal: { fontSize: 18, fontWeight: "bold", marginTop: 10 },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  button: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 18 },
});
