import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Share,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Event } from "../types/events";
import { useTheme } from "../context/ThemeContext";
import { useFavorites } from "../context/FavoritesContext";

interface EventCardProps {
  event: Event;
  size: "large" | "small";
  onPress?: (event: Event) => void;
}

const { width } = Dimensions.get("window");

const EventCard: React.FC<EventCardProps> = ({ event, size, onPress }) => {
  const { colors } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();

  const handleShare = async () => {
    try {
      await Share.share({
        message: ` ¡No te pierdas ${event.titulo}!  ${event.lugar} ${event.fecha ? ` ${event.fecha}` : ""}`,
        title: event.titulo,
      });
    } catch (error) {
      console.error("Error al compartir evento:", error);
    }
  };

  const handleFavoritePress = () => {
    toggleFavorite(event);
  };

  const isLarge = size === "large";
  const favorite = isFavorite(event.id);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          width: isLarge ? width * 0.75 : width * 0.4,
        },
      ]}
      onPress={() => onPress?.(event)}
      activeOpacity={0.9}
    >
      <Image 
        source={event.imagen || { uri: event.imagen_url }} 
        style={styles.image} 
        resizeMode="cover" 
        onError={() => console.log('❌ Error cargando imagen para:', event.titulo)}
      />

      {/* Capa translúcida para contraste */}
      <View style={styles.overlay} />

      {/* Información del evento */}
      <View style={styles.infoContainer}>
        <Text style={[styles.title, { color: "#fff" }]} numberOfLines={2}>
          {event.titulo}
        </Text>

        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Icon name="location-on" size={12} color="#fff" />
            <Text style={[styles.detailText, { color: "#f0f0f0" }]} numberOfLines={1}>
              {event.lugar}
            </Text>
          </View>

          {event.fecha && (
            <View style={styles.detailRow}>
              <Icon name="calendar-today" size={12} color="#fff" />
              <Text style={[styles.detailText, { color: "#f0f0f0" }]} numberOfLines={1}>
                {event.fecha}
              </Text>
            </View>
          )}

          {event.precio && (
            <View style={styles.detailRow}>
              <Icon name="attach-money" size={12} color={colors.accent} />
              <Text style={[styles.priceText, { color: colors.accent }]}>
                {event.precio}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Botones de acción (Favorito + Compartir) */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: "rgba(255,255,255,0.9)" }]}
          onPress={handleFavoritePress}
        >
          <Icon
            name={favorite ? "favorite" : "favorite-border"}
            size={18}
            color={favorite ? colors.accent : "#000"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: "rgba(255,255,255,0.9)" }]}
          onPress={handleShare}
        >
          <Icon name="share" size={18} color="#000" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(EventCard);

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    marginRight: 16,
    height: 210,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  image: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  infoContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  detailsContainer: {
    gap: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    flex: 1,
  },
  priceText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  actionsContainer: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "column",
    gap: 8,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
});
