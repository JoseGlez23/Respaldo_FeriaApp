import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Event } from "../types/events";
import { useTheme } from "../context/ThemeContext";

export default function EventDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { event } = route.params as { event: Event };
  const { colors, isDark } = useTheme();

  // Animaciones
  const headerAnim = useRef(new Animated.Value(0)).current;
  const imageAnim = useRef(new Animated.Value(0)).current;
  const detailsAnim = useRef(new Animated.Value(0)).current;
  const infoAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  const handleReserve = () => {
    Animated.sequence([
      Animated.timing(buttonAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.navigate("Zones", { event });
    });
  };

  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(imageAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(detailsAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(infoAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.elastic(1),
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar 
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.header}
      />

      {/* 🔙 Header */}
      <Animated.View 
        style={[
          styles.header, 
          { backgroundColor: colors.header },
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 0],
                }),
              },
            ],
          }
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Detalles del evento
        </Text>
        <View style={{ width: 26 }} />
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 🖼 Imagen y título */}
        <Animated.View 
          style={[
            styles.card, 
            { backgroundColor: colors.card },
            {
              opacity: imageAnim,
              transform: [
                {
                  translateY: imageAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <Image
            source={{
              uri:
                event?.imagen_url ||
                event?.imagen?.uri ||
                "https://via.placeholder.com/400x300?text=Imagen+no+disponible",
            }}
            style={styles.image}
            resizeMode="cover"
            onError={() =>
              console.log("❌ Error al cargar imagen:", event?.imagen_url)
            }
          />

          <View style={styles.infoContainer}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>
                {event.titulo}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Desde {event.precio || "$200"}
              </Text>
            </View>
            <View style={styles.ratingContainer}>
              <Text style={[styles.rating, { color: colors.text }]}>4.9</Text>
              <Icon name="star" size={20} color="#FFD700" />
            </View>
          </View>
        </Animated.View>

        {/* 🕒 Detalles */}
        <Animated.View 
          style={[
            styles.detailGrid,
            {
              opacity: detailsAnim,
              transform: [
                {
                  translateY: detailsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            }
          ]}
        >
          {[
            { icon: "access-time", label: "Hora", value: event.horario || "10:00 p.m.", color: colors.text },
            { icon: "event", label: "Fecha", value: event.fecha || "2024-03-01", color: colors.text },
            { icon: "sell", label: "Precio de boleto", value: `Desde ${event.precio || "$200"}`, color: colors.accent },
            { icon: "qr-code", label: "Código", value: "Código QR", color: colors.text },
          ].map((detail, index) => (
            <Animated.View
              key={index}
              style={[
                styles.detailBox, 
                { backgroundColor: colors.card },
                {
                  opacity: detailsAnim,
                  transform: [
                    {
                      scale: detailsAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                }
              ]}
            >
              <View style={[styles.iconContainer, { backgroundColor: colors.accent + "20" }]}>
                <Icon name={detail.icon as any} size={24} color={colors.accent} />
              </View>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                {detail.label}
              </Text>
              <Text style={[styles.detailValue, { color: detail.color }]}>
                {detail.value}
              </Text>
            </Animated.View>
          ))}
        </Animated.View>

        {/* 📄 Más información */}
        <Animated.View 
          style={[
            styles.infoSection,
            {
              opacity: infoAnim,
              transform: [
                {
                  translateY: infoAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <Text style={[styles.infoTitle, { color: colors.text }]}>
            Más información
          </Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {event.descripcion ||
              `Prepárate para una noche inolvidable con ${event.titulo}.`}
          </Text>
        </Animated.View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* 🔘 Botón */}
      <Animated.View 
        style={[
          styles.footer, 
          { backgroundColor: colors.card, borderTopColor: colors.border },
          {
            opacity: buttonAnim,
            transform: [
              {
                translateY: buttonAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [100, 0],
                }),
              },
            ],
          }
        ]}
      >
        <TouchableOpacity 
          style={[styles.reserveButton, { backgroundColor: colors.accent }]} 
          onPress={handleReserve}
          activeOpacity={0.8}
        >
          <Text style={[styles.reserveText, { color: colors.buttonText }]}>
            Reserva ahora
          </Text>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  card: {
    marginHorizontal: 20,
    borderRadius: 12,
    marginTop: 10,
    elevation: 2,
    overflow: "hidden",
  },
  image: { width: "100%", height: 200 },
  infoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
  },
  title: { fontSize: 18, fontWeight: "bold" },
  subtitle: { fontSize: 14 },
  ratingContainer: { flexDirection: "row", alignItems: "center" },
  rating: { fontWeight: "bold", fontSize: 16, marginRight: 5 },
  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  detailBox: { 
    alignItems: "center", 
    width: "45%", 
    marginBottom: 20,
    padding: 15,
    borderRadius: 12,
  },
  iconContainer: {
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  detailLabel: { fontSize: 13 },
  detailValue: { fontWeight: "bold", fontSize: 15 },
  infoSection: { paddingHorizontal: 20, marginBottom: 20 },
  infoTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  infoText: { fontSize: 15, lineHeight: 22 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    padding: 15,
  },
  reserveButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  reserveText: { fontSize: 17, fontWeight: "bold" },
});
