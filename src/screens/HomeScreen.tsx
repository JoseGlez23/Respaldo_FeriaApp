import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Image,
  Animated,
  Easing,
  Dimensions,
  ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../context/ThemeContext";
import { useFavorites } from "../context/FavoritesContext";
import EventCard from "../components/EventCard";
import HamburgerMenu from "../components/HamburgerMenu";
import { Event } from "../types/events";
import { eventService } from "../services/eventService";
import { getEventImageUrl } from "../utils/storageUtils";
import { adaptEventFromDB } from "../utils/eventAdapter";

const { width } = Dimensions.get("window");

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors, isDark, toggleTheme } = useTheme();
  const { favorites } = useFavorites();

  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Animaciones
  const headerAnim = useRef(new Animated.Value(0)).current;
  const locationAnim = useRef(new Animated.Value(0)).current;
  const featuredAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const popularAnim = useRef(new Animated.Value(0)).current;
  const themeButtonAnim = useRef(new Animated.Value(1)).current;

  // Cargar eventos reales
  const loadEvents = async () => {
    try {
      const eventsData = await eventService.getEvents();
      const adaptedEvents = eventsData.map(adaptEventFromDB);
      setEvents(adaptedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
      Alert.alert('Error', 'No se pudieron cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Reiniciar animaciones al hacer pull-to-refresh
    Animated.parallel([
      Animated.timing(featuredAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(ctaAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(popularAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      loadEvents().finally(() => {
        setRefreshing(false);
        startAnimations();
      });
    });
  }, [featuredAnim, ctaAnim, popularAnim]);

  // Usar eventos reales en lugar de datos de ejemplo
  const featuredEvents = useMemo(() => events.slice(0, 2), [events]);
  const popularEvents = useMemo(() => events.slice(1, 4), [events]);

  const handleEventPress = useCallback((event: Event) => {
    navigation.navigate('EventDetail', { event });
  }, [navigation]);

  // Función para navegar a la pantalla de búsqueda
  const handleSearchPress = useCallback(() => {
    // Animación de pulsación en el botón CTA
    Animated.sequence([
      Animated.timing(ctaAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(ctaAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.navigate('EventSearch');
    });
  }, [navigation, ctaAnim]);

  const handleNavigation = useCallback((screen: string) => {
    switch (screen) {
      case 'favorites':
        Alert.alert("Favoritos", `Tienes ${favorites.length} eventos favoritos`);
        break;
      case 'profile':
        Alert.alert("Perfil", "Funcionalidad de perfil en desarrollo");
        break;
      case 'tickets':
        Alert.alert("Mis Boletos", "Funcionalidad de boletos en desarrollo");
        break;
      case 'settings':
        Alert.alert("Configuración", "Ajustes de la aplicación");
        break;
      default:
        break;
    }
  }, [favorites.length]);

  // Animación del botón de tema
  const handleThemeToggle = useCallback(() => {
    Animated.sequence([
      Animated.timing(themeButtonAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(themeButtonAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      toggleTheme();
    });
  }, [toggleTheme, themeButtonAnim]);

  // Iniciar animaciones cuando el componente se monta
  const startAnimations = useCallback(() => {
    Animated.stagger(100, [
      // Header - desliza desde arribay
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      // Ubicación - fade in
      Animated.timing(locationAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      // Eventos recomendados - desliza desde la izquierda
      Animated.timing(featuredAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      // Botón CTA - escala y fade
      Animated.timing(ctaAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.elastic(1.2),
      }),
      // Eventos populares - desliza desde la derecha
      Animated.timing(popularAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, [headerAnim, locationAnim, featuredAnim, ctaAnim, popularAnim]);

  useEffect(() => {
    loadEvents().then(() => {
      startAnimations();
    });
  }, [startAnimations]);

  const renderEventItem = useCallback(({ item, size }: { item: Event; size: "large" | "small" }) => (
    <EventCard event={item} size={size} onPress={handleEventPress} />
  ), [handleEventPress]);

  const renderSection = (title: string, data: Event[], size: "large" | "small", animValue: Animated.Value) => (
    data.length > 0 && (
      <Animated.View 
        style={[
          styles.section,
          {
            opacity: animValue,
            transform: [
              {
                translateY: animValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Animated.Text 
            style={[
              styles.sectionTitle, 
              { color: colors.text },
              {
                opacity: animValue,
                transform: [
                  {
                    translateX: animValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 0],
                    }),
                  },
                ],
              }
            ]}
          >
            {title}
          </Animated.Text>
        </View>
        
        <FlatList
          data={data}
          horizontal
          renderItem={({ item, index }) => (
            <Animated.View
              style={{
                opacity: animValue,
                transform: [
                  {
                    translateX: animValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [size === "large" ? -100 : 100, 0],
                    }),
                  },
                ],
              }}
            >
              {renderEventItem({ item, size })}
            </Animated.View>
          )}
          keyExtractor={(item) => `${title}-${item.id}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          snapToAlignment="center"
          decelerationRate="fast"
        />
      </Animated.View>
    )
  );

  // Mostrar loading mientras se cargan los eventos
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
      {/* Header Mejorado con Animación */}
      <Animated.View 
        style={[
          styles.header, 
          { backgroundColor: colors.background },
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
        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => setMenuVisible(true)}
        >
          <Icon name="menu" size={28} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={[styles.appTitle, { color: colors.text }]}>Inicio</Text>
        </View>
        
        <Animated.View style={{ transform: [{ scale: themeButtonAnim }] }}>
          <TouchableOpacity onPress={handleThemeToggle} style={styles.themeButton}>
            <Icon 
              name={isDark ? "wb-sunny" : "nights-stay"} 
              size={24} 
              color={colors.text} 
            />
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Ubicación con Animación */}
        <Animated.View 
          style={[
            styles.locationContainer,
            {
              opacity: locationAnim,
              transform: [
                {
                  translateY: locationAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            }
          ]}
        >
          <Icon name="location-on" size={20} color={colors.textSecondary} />
          <Text style={[styles.locationText, { color: colors.textSecondary }]}>
            Feria del Algodón, SLRC
          </Text>
        </Animated.View>

        {/* Eventos recomendados */}
        {renderSection("Eventos recomendados", featuredEvents, "large", featuredAnim)}

        {/* Botón principal de búsqueda con Animación */}
        <Animated.View
          style={[
            {
              opacity: ctaAnim,
              transform: [ 
                {
                  scale: ctaAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
                {
                  translateY: ctaAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity 
            style={[styles.ctaButton, { backgroundColor: colors.accent }]}
            onPress={handleSearchPress}
            activeOpacity={0.8}
          >
            <Icon name="search" size={20} color="#FFFFFF" />
            <Text style={styles.ctaButtonText}>BUSCAR ENTRADAS PARA EVENTOS</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Eventos populares */}
        {renderSection("Eventos populares", popularEvents, "small", popularAnim)}

        {/* Mostrar mensaje si no hay eventos */}
        {events.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <Icon name="event-busy" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No hay eventos disponibles
            </Text>
          </View>
        )}

        {/* Espacio al final */}
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Menú Hamburguesa */}
      <HamburgerMenu 
        visible={menuVisible} 
        onClose={() => setMenuVisible(false)}
        onNavigate={handleNavigation}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  menuButton: {
    padding: 4,
  },
  headerCenter: {
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 22,
    fontWeight: "bold",
  },
  themeButton: {
    padding: 6,
    borderRadius: 20,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 10,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10,
  },
  locationText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginVertical: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  ctaButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});