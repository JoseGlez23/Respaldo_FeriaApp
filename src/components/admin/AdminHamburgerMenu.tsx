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
  GestureResponderEvent,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../../context/ThemeContext";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

interface AdminHamburgerMenuProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
}

const AdminHamburgerMenu: React.FC<AdminHamburgerMenuProps> = ({
  visible,
  onClose,
  onNavigate,
}) => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();

  // 📦 Items del menú del administrador
  const menuItems = [
    { id: "AdminEventList", label: "Eventos", icon: "event" },
    { id: "AdminDashboard", label: "Panel de Control", icon: "dashboard" },
    { id: "AdminSettings", label: "Perfil", icon: "profile" },
  ];

  // 🪄 Animación lateral
  const slideAnim = useRef(new Animated.Value(-width * 0.85)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -width * 0.85,
      duration: visible ? 300 : 250,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const handleMenuItemPress = (itemId: string) => {
    Animated.timing(slideAnim, {
      toValue: -width * 0.85,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      setTimeout(() => {
        navigation.navigate(itemId);
      }, 100);
    });
  };

  const handleOverlayPress = () => {
    Animated.timing(slideAnim, {
      toValue: -width * 0.85,
      duration: 250,
      useNativeDriver: true,
    }).start(onClose);
  };

  const stopPropagation = (e: GestureResponderEvent) => {
    e.stopPropagation();
  };

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleOverlayPress}
      >
        <Animated.View
          style={[
            styles.menuContainerWrapper,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <TouchableOpacity
            style={styles.menuContainerTouchable}
            activeOpacity={1}
            onPress={stopPropagation}
          >
            <View style={[styles.menuContainer, { backgroundColor: colors.background }]}>
              {/* Header */}
              <View style={[styles.menuHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  Admin Panel
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Icon name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              {/* Items */}
              <ScrollView style={styles.menuContent} showsVerticalScrollIndicator={false}>
                {menuItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.menuItem, { borderBottomColor: colors.border }]}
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
                    <Icon
                      name="chevron-right"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Footer */}
              <View style={[styles.menuFooter, { borderTopColor: colors.border }]}>
                <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                  Feria del Algodón 2025
                </Text>
                <Text style={[styles.footerSubtext, { color: colors.textSecondary }]}>
                  Administrador
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

export default AdminHamburgerMenu;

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
    shadowOffset: { width: 2, height: 0 },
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
