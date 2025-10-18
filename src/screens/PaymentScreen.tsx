import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

export default function PaymentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { tickets, totalPrice } = route.params || {};
  const { colors, isDark } = useTheme();

  // Animaciones
  const headerAnim = useRef(new Animated.Value(0)).current;
  const totalAnim = useRef(new Animated.Value(0)).current;
  const detailsAnim = useRef(new Animated.Value(0)).current;
  const infoAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  // 🔙 Cancelar → Regresa al Home
  const handleCancel = () => {
    navigation.navigate("Home");
  };

  // ✅ Confirmar pago con animación
  const handlePay = () => {
    // Animación de pulsación en el botón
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
      alert("✅ Pago realizado con éxito. ¡Disfruta tu evento! 🎉");
      navigation.navigate("Home");
    });
  };

  // 🎟️ Crear lista de boletos seleccionados dinámicamente
  const selectedTickets = Object.entries(tickets)
    .filter(([_, quantity]) => quantity > 0)
    .map(([type, quantity]) => {
      let label = "";
      if (type === "vip") label = "Boleto VIP";
      else if (type === "plata") label = "Boleto Plata";
      else if (type === "general") label = "Boleto General";
      return { label, quantity };
    });

  // Iniciar animaciones
  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(totalAnim, {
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar 
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.header}
      />
      
      {/* 🔙 Header con Animación */}
      <Animated.View 
        style={[
          styles.header, 
          { backgroundColor: colors.header, borderBottomColor: colors.border },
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
        <TouchableOpacity onPress={handleCancel}>
          <Text style={[styles.cancelText, { color: colors.text }]}>
            Cancelar
          </Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Pago
        </Text>
        <View style={{ width: 50 }} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        style={{ backgroundColor: colors.background }}
      >
        {/* 💵 Total con Animación */}
        <Animated.View 
          style={[
            styles.card, 
            { backgroundColor: colors.card },
            {
              opacity: totalAnim,
              transform: [
                {
                  translateY: totalAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <View style={styles.totalRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Total
            </Text>
            <Text style={[styles.total, { color: colors.text }]}>
              ${totalPrice?.toLocaleString() || "0"}
            </Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Boletos seleccionados más cargo por servicio
          </Text>
        </Animated.View>

        {/* 📄 Datos del pedido con Animación */}
        <Animated.View 
          style={[
            styles.dataCard, 
            { backgroundColor: colors.card },
            {
              opacity: detailsAnim,
              transform: [
                {
                  translateY: detailsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <Text style={[styles.dataTitle, { color: colors.text }]}>
            Datos del Pedido
          </Text>

          {selectedTickets.length > 0 ? (
            selectedTickets.map((item, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.ticketItem,
                  {
                    opacity: detailsAnim,
                    transform: [
                      {
                        translateX: detailsAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0],
                        }),
                      },
                    ],
                  }
                ]}
              >
                <Text style={[styles.dataText, { color: colors.text }]}>
                  🎟️ {item.quantity} {item.label}
                  {item.quantity > 1 ? "s" : ""}
                </Text>
              </Animated.View>
            ))
          ) : (
            <Text style={[styles.dataText, { color: colors.textSecondary }]}>
              No se seleccionaron boletos.
            </Text>
          )}

          <View style={[styles.totalSeparator, { backgroundColor: colors.border }]} />
          
          <Animated.View 
            style={[
              styles.totalContainer,
              {
                opacity: detailsAnim,
                transform: [
                  {
                    translateY: detailsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              }
            ]}
          >
            <Text style={[styles.totalLabel, { color: colors.text }]}>
              Total a pagar:
            </Text>
            <Text style={[styles.totalAmount, { color: colors.accent }]}>
              ${totalPrice?.toLocaleString() || "0"}
            </Text>
          </Animated.View>
        </Animated.View>

        {/* ℹ️ Información adicional con Animación */}
        <Animated.View 
          style={[
            styles.infoCard, 
            { backgroundColor: colors.card },
            {
              opacity: infoAnim,
              transform: [
                {
                  translateY: infoAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <Text style={[styles.infoTitle, { color: colors.text }]}>
            Información importante
          </Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            • Los boletos son nominativos{"\n"}
            • Presentar identificación al ingresar{"\n"}
            • No se permiten reembolsos{"\n"}
            • Llegar 30 minutos antes del evento
          </Text>
        </Animated.View>

        <View style={{ height: 60 }} />
      </ScrollView>

      {/* 🔘 Botón de pago con Animación */}
      <Animated.View 
        style={[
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
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.payButton, { backgroundColor: colors.accent }]}
          onPress={handlePay}
          activeOpacity={0.8}
        >
          <Text style={[styles.payText, { color: colors.buttonText }]}>
            Pagar ${totalPrice?.toLocaleString() || "0"}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
  scrollContainer: { 
    paddingBottom: 120 
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: width * 0.05,
    paddingVertical: width * 0.03,
    borderBottomWidth: 1,
  },
  cancelText: {
    fontSize: width * 0.04,
    fontWeight: "500",
  },
  headerTitle: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
  card: {
    marginHorizontal: width * 0.05,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    padding: width * 0.04,
    marginTop: 20,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
  total: {
    fontSize: width * 0.05,
    fontWeight: "bold",
  },
  separator: {
    height: 1,
    marginVertical: 10,
  },
  subText: {
    fontSize: width * 0.035,
  },
  dataCard: {
    marginHorizontal: width * 0.05,
    marginTop: 20,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    padding: width * 0.04,
  },
  dataTitle: {
    fontSize: width * 0.045,
    fontWeight: "bold",
    marginBottom: 15,
  },
  ticketItem: {
    marginBottom: 8,
  },
  dataText: {
    fontSize: width * 0.038,
  },
  totalSeparator: {
    height: 1,
    marginVertical: 15,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: width * 0.04,
    fontWeight: "600",
  },
  totalAmount: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
  infoCard: {
    marginHorizontal: width * 0.05,
    marginTop: 20,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    padding: width * 0.04,
  },
  infoTitle: {
    fontSize: width * 0.04,
    fontWeight: "bold",
    marginBottom: 10,
  },
  infoText: {
    fontSize: width * 0.035,
    lineHeight: 20,
  },
  payButton: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: width * 0.045,
    alignItems: "center",
    justifyContent: "center",
  },
  payText: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
});