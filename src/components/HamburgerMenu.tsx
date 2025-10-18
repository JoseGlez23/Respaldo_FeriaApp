import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../context/ThemeContext";
import { useFavorites } from "../context/FavoritesContext";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

interface HamburgerMenuProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
}

const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  visible,
  onClose,
  onNavigate,
}) => {
  const { colors } = useTheme();
  const { favorites } = useFavorites();
  const navigation = useNavigation<any>();

  // Animación del menú
  const slideAnim = useRef(new Animated.Value(-width * 0.85)).current;

  const menuItems = [
    { id: "home", label: "Inicio", icon: "home" },
    { id: "tickets", label: "Mis Boletos", icon: "confirmation-number" },
    { id: "favorites", label: "Favoritos", icon: "favorite" },
    { id: "profile", label: "Perfil", icon: "person" },
  ];

  // Animación de entrada / salida
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -width * 0.85,
      duration: visible ? 300 : 250,
      useNativeDriver: true,
    }).start();
  }, [visible, slideAnim]);

  const handleMenuItemPress = (itemId: string) => {
    Animated.timing(slideAnim, {
      toValue: -width * 0.85,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onClose();

      // ✅ Navegación corregida
      if (itemId === "favorites") {
        setTimeout(() => navigation.navigate("Favorites"), 100);
      } else if (itemId === "home") {
        setTimeout(() => navigation.navigate("Home"), 100);
      } else if (itemId === "profile") {
        setTimeout(() => navigation.navigate("Profile"), 100);
      } else if (itemId === "tickets") {
        setTimeout(() => navigation.navigate("MyTickets"), 100); // ✅ Ahora sí navega correctamente
      } else {
        onNavigate(itemId);
      }
    });
  };

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: -width * 0.85,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  const handleOverlayPress = () => {
    handleClose();
  };

  const handleMenuPress = (event: any) => {
    event.stopPropagation();
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleOverlayPress}
      >
        <Animated.View
          style={[
            styles.menuContainerWrapper,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.menuContainerTouchable}
            activeOpacity={1}
            onPress={handleMenuPress}
          >
            <View
              style={[styles.menuContainer, { backgroundColor: colors.background }]}
            >
              {/* Header */}
              <View
                style={[styles.menuHeader, { borderBottomColor: colors.border }]}
              >
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Menú
                </Text>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <Icon name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              {/* Items */}
              <ScrollView
                style={styles.menuContent}
                showsVerticalScrollIndicator={false}
              >
                {menuItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuItem,
                      { borderBottomColor: colors.border },
                    ]}
                    onPress={() => handleMenuItemPress(item.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuItemLeft}>
                      <Icon
                        name={item.icon as any}
                        size={22}
                        color={colors.text}
                        style={styles.menuIcon}
                      />
                      <Text style={[styles.menuItemLabel, { color: colors.text }]}>
                        {item.label}
                      </Text>
                    </View>

                    {item.id === "favorites" && favorites.length > 0 && (
                      <View
                        style={[styles.badge, { backgroundColor: colors.accent }]}
                      >
                        <Text style={styles.badgeText}>{favorites.length}</Text>
                      </View>
                    )}

                    <Icon
                      name="chevron-right"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Footer */}
              <View
                style={[styles.menuFooter, { borderTopColor: colors.border }]}
              >
                <Text
                  style={[styles.footerText, { color: colors.textSecondary }]}
                >
                  Feria del Algodón 2025
                </Text>
                <Text
                  style={[styles.footerSubtext, { color: colors.textSecondary }]}
                >
                  San Luis Río Colorado
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  menuContainerWrapper: {
    width: "85%",
    height: "100%",
    position: "absolute",
    left: 0,
    top: 0,
  },
  menuContainerTouchable: {
    flex: 1,
  },
  menuContainer: {
    width: "100%",
    height: "100%",
    shadowColor: "#000",
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 4,
  },
  menuContent: {
    flex: 1,
    paddingTop: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIcon: {
    marginRight: 15,
  },
  menuItemLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 24,
    alignItems: "center",
    marginRight: 8,
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  menuFooter: {
    padding: 20,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
  },
});

export default HamburgerMenu;
