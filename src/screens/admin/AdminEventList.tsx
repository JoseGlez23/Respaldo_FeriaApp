import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  SafeAreaView,
  StatusBar,
  FlatList,
  RefreshControl,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { supabase } from "../../config/supabase";
import { formatEventDate, formatPrice } from "../../utils/storageUtils";
import AdminHamburgerMenu from "../../components/admin/AdminHamburgerMenu";

const { width, height } = Dimensions.get("window");

// 🔹 Formato de hora HH:mm
const formatTime = (t?: string | null) => {
  if (!t) return "—";
  const parts = t.split(":");
  if (parts.length < 2) return t;
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
};

export default function AdminEventList({ navigation }: any) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [refreshing, setRefreshing] = useState(false);

  // 🎞️ Animación del botón de refresh
  const spinAnim = useRef(new Animated.Value(0)).current;

  // 🔄 Animación giratoria del botón
  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const startSpin = () => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      })
    ).start();
    setTimeout(() => spinAnim.stopAnimation(() => spinAnim.setValue(0)), 1000);
  };

  // 📡 Cargar eventos desde Supabase
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .order("fecha", { ascending: true })
        .order("hora", { ascending: true });

      if (error) throw error;
      const formatted = (data || []).map((item: any) => ({
        ...item,
        imageUrl: item.imagen_url || null,
      }));
      setEvents(formatted);
    } catch (err: any) {
      console.error("fetchEvents error:", err);
      Alert.alert("Error", "No se pudieron cargar los eventos.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ✅ Canal en tiempo real
  useEffect(() => {
    fetchEvents();

    const channel = supabase
      .channel("public:eventos")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "eventos" },
        () => fetchEvents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 🗑️ Eliminar evento
  const handleDelete = async (id: string) => {
    Alert.alert("Eliminar evento", "¿Deseas eliminar este evento?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.from("eventos").delete().eq("id", id);
          if (error) {
            Alert.alert("Error", error.message);
          } else {
            console.log("🗑️ Evento eliminado correctamente");
          }
        },
      },
    ]);
  };

  // 🪧 Tarjeta de evento
  const renderCard = ({ item }: any) => (
    <View
      style={[
        styles.card,
        viewMode === "grid" && { width: width * 0.44, marginHorizontal: 8 },
      ]}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.noImage}>
          <Text style={{ color: "#999" }}>Sin imagen</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.eventName} numberOfLines={2}>
          {item.titulo}
        </Text>
        <Text style={styles.eventDetails}>
          📅 {formatEventDate(item.fecha)}{"\n"}
          🕒 {formatTime(item.hora)}{"\n"}
          📍 {item.lugar}{"\n"}
          💲 {item.precio ? formatPrice(item.precio) : "N/A"}
        </Text>

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("AdminEditEvent", { event: item })}
          >
            <Text style={styles.buttonText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item.id)}
          >
            <Text style={styles.buttonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading)
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#ff6b6b" />
        <Text style={{ color: "#555", marginTop: 10 }}>Cargando eventos...</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* 🔹 Encabezado */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Icon name="menu" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lista de eventos</Text>
        <TouchableOpacity
          onPress={() => setViewMode(viewMode === "list" ? "grid" : "list")}
        >
          <Icon
            name={viewMode === "list" ? "view-grid" : "view-agenda"}
            size={24}
            color="#000"
          />
        </TouchableOpacity>
      </View>

      {/* 🔹 Lista de eventos */}
      <FlatList
        data={events}
        renderItem={renderCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={viewMode === "grid" ? 2 : 1}
        key={viewMode}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchEvents} />
        }
        contentContainerStyle={{ paddingBottom: height * 0.2 }}
      />

      {/* 🔄 Botón de Refresh (inferior izquierda) */}
      <Animated.View
        style={[
          styles.refreshButton,
          { transform: [{ rotate: spin }] },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            startSpin();
            fetchEvents();
          }}
          style={styles.refreshTouchable}
        >
          <Icon name="refresh" size={26} color="#000" />
        </TouchableOpacity>
      </Animated.View>

      {/* ➕ Botón flotante para agregar evento */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AdminAddEvent")}
      >
        <Icon name="plus" size={30} color="#fff" />
      </TouchableOpacity>

      {/* 🍔 Menú hamburguesa */}
      <AdminHamburgerMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onNavigate={(screen) => {
          setMenuVisible(false);
          navigation.navigate(screen);
        }}
      />
    </SafeAreaView>
  );
}

/* 🎨 Estilos */
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#fff",
    height: height * 0.09,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: "#eee",
    elevation: 5,
  },
  headerTitle: { fontSize: width * 0.048, fontWeight: "bold", color: "#000" },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 15,
    elevation: 4,
    padding: 12,
    marginHorizontal: 8,
  },
  image: {
    width: "100%",
    height: 170,
    borderRadius: 12,
    marginBottom: 10,
    resizeMode: "cover",
  },
  noImage: {
    width: "100%",
    height: 170,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  info: { flex: 1 },
  eventName: { fontWeight: "bold", fontSize: 15, color: "#000" },
  eventDetails: { fontSize: 13, color: "#555", marginVertical: 5 },
  buttonsRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  editButton: {
    backgroundColor: "#ff6b6b",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  deleteButton: {
    backgroundColor: "#E74C3C",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* ➕ Botón flotante */
  addButton: {
    position: "absolute",
    bottom: 25,
    alignSelf: "center",
    backgroundColor: "#FAB927",
    width: width * 0.18,
    height: width * 0.18,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
  },

  /* 🔄 Refresh */
  refreshButton: {
    position: "absolute",
    bottom: 30,
    left: 30,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 50,
    padding: 12,
    elevation: 4,
  },
  refreshTouchable: {
    alignItems: "center",
    justifyContent: "center",
  },
});
