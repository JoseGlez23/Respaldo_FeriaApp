import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Animated,
  Easing,
  Image,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../context/ThemeContext";
import { eventService } from "../services/eventService";
import { adaptEventFromDB } from "../utils/eventAdapter";

const { width } = Dimensions.get("window");

export default function EventSearchScreen({ navigation }) {
  const { colors } = useTheme();
  const [allEvents, setAllEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 🚀 Cargar eventos
  const loadEvents = async () => {
    try {
      const eventsData = await eventService.getEvents();
      const adapted = eventsData.map(adaptEventFromDB);
      setAllEvents(adapted);
    } catch (error) {
      console.error("Error cargando eventos:", error);
    } finally {
      setLoading(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // 🔍 Filtrar eventos
  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allEvents;
    return allEvents.filter(
      (event) =>
        event.titulo?.toLowerCase().includes(query) ||
        event.lugar?.toLowerCase().includes(query) ||
        event.fecha?.toLowerCase().includes(query)
    );
  }, [searchQuery, allEvents]);

  // 🖱️ Click evento
  const handleEventPress = useCallback(
    (event) => {
      navigation.navigate("EventDetail", { event });
    },
    [navigation]
  );

  // 📦 Render tarjeta evento
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      onPress={() => handleEventPress(item)}
      activeOpacity={0.9}
    >
      <Image
        source={{ uri: item.imagen_url }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={[styles.eventTitle, { color: colors.text }]}>
          {item.titulo}
        </Text>
        <View style={styles.infoRow}>
          <Icon name="place" size={18} color={colors.accent} />
          <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>
            {item.lugar}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="event" size={18} color={colors.accent} />
          <Text style={[styles.eventInfo, { color: colors.textSecondary }]}>
            {item.fecha}
          </Text>
        </View>
        <Text style={[styles.eventPrice, { color: colors.accent }]}>
          💲 {item.precio || "Precio no disponible"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // 📱 Cargando
  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Cargando eventos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* 🔝 Header con buscador */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <Icon name="search" size={22} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            placeholder="Buscar eventos por nombre o lugar"
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* 📜 Lista de resultados */}
      {filteredEvents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="event-busy" size={80} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No se encontraron eventos
          </Text>
        </View>
      ) : (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <FlatList
            data={filteredEvents}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: Platform.OS === "android" ? 10 : 0,
    marginBottom: 8,
  },
  backButton: {
    padding: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f3f6",
    borderRadius: 12,
    marginLeft: 8,
    paddingHorizontal: 10,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  card: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cardImage: {
    width: "100%",
    height: 200,
  },
  cardContent: {
    padding: 14,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  eventInfo: {
    fontSize: 15,
    marginLeft: 4,
  },
  eventPrice: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    marginTop: 12,
    fontSize: 17,
    textAlign: "center",
  },
});
