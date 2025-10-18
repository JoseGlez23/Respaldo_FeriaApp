import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../config/supabase";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { user, signOut, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState({ nombre: "", email: "", telefono: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState(profile);
  const [loading, setLoading] = useState(false);

  // Animaciones (sin cambios visuales)
  const headerAnim = useRef(new Animated.Value(0)).current;
  const avatarAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  // ---- Helpers ----
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "No especificado";
    const digits = phone.replace(/\D/g, "").slice(0, 10);
    if (digits.length < 10) return digits.replace(/(\d{3})(\d{0,3})(\d{0,4})/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(" ")
    );
    return digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
  };

  // Cargar datos
  const loadUserProfile = () => {
    if (!user) return;
    const nombreCompleto = `${user.nombre || ""} ${user.apellido || ""}`.trim();
    const userProfile = {
      nombre: nombreCompleto,
      email: user.email,
      telefono: formatPhoneNumber(user.telefono) || "No especificado",
    };
    setProfile(userProfile);
    setTempProfile(userProfile);
    setLoading(false);
  };

  useEffect(() => {
    loadUserProfile();
  }, [user]);

  useEffect(() => {
    if (user && !authLoading) {
      Animated.stagger(100, [
        Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(avatarAnim, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(formAnim, { toValue: 1, duration: 600, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(buttonAnim, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      ]).start();
    }
  }, [user, authLoading]);

  // Guardar
  const handleSave = async () => {
    try {
      if (!user?.id) return Alert.alert("Error", "Usuario no identificado");
      setLoading(true);

      const nameParts = (tempProfile.nombre || "").trim().split(/\s+/);
      const firstName = nameParts.shift() || "";
      const lastName = nameParts.join(" ");

      const cleanedPhone = (tempProfile.telefono || "").replace(/\D/g, "");

      const { error } = await supabase
        .from("usuario")
        .update({
          nombre: firstName,
          apellido: lastName,
          telefono: cleanedPhone || null,
        })
        .eq("id", user.id);

      if (error) throw error;

      setProfile({
        nombre: `${firstName} ${lastName}`.trim(),
        email: tempProfile.email,
        telefono: formatPhoneNumber(cleanedPhone),
      });
      setIsEditing(false);
      Alert.alert("✅ Éxito", "Perfil actualizado correctamente");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo actualizar el perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
  };

  const handleChange = (field: keyof typeof tempProfile, value: string) => {
    // Formateo en vivo del teléfono
    if (field === "telefono") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      const formatted = formatPhoneNumber(digits);
      setTempProfile((p) => ({ ...p, telefono: formatted }));
      return;
    }
    setTempProfile((p) => ({ ...p, [field]: value }));
  };

  const handleLogout = async () => {
    Alert.alert("Cerrar Sesión", "¿Estás seguro de que quieres cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar Sesión",
        style: "destructive",
        onPress: async () => {
          await signOut();
          navigation.navigate("Login" as never);
        },
      },
    ]);
  };

  if (authLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Cargando perfil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header superior */}
      <Animated.View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mi Perfil</Text>
        <View style={styles.placeholder} />
      </Animated.View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Avatar + nombre */}
        <Animated.View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.accent + "20" }]}>
            <Text style={[styles.avatarText, { color: colors.accent }]}>
              {getInitials(profile.nombre || "U S")}
            </Text>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>{profile.nombre || "Usuario"}</Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{profile.email}</Text>
        </Animated.View>

        {/* Tarjeta de información */}
        <Animated.View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Text
              style={[styles.sectionTitle, { color: colors.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Información Personal
            </Text>

            {!isEditing ? (
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <Icon name="edit" size={20} color={colors.accent} />
              </TouchableOpacity>
            ) : (
              <View style={styles.actionsRow}>
                <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
                  <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  style={[styles.saveButton, { backgroundColor: colors.accent }]}
                  disabled={loading}
                >
                  <Text style={styles.saveText}>{loading ? "Guardando..." : "Guardar"}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.form}>
            {[
              { key: "nombre", label: "Nombre completo", editable: true },
              { key: "email", label: "Correo electrónico", editable: false },
              { key: "telefono", label: "Teléfono", editable: true },
            ].map((field) => (
              <View key={field.key} style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>{field.label}</Text>
                {isEditing && field.editable ? (
                  <TextInput
                    style={[
                      styles.input,
                      { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                    ]}
                    value={tempProfile[field.key as keyof typeof tempProfile]}
                    onChangeText={(v) => handleChange(field.key as keyof typeof tempProfile, v)}
                    keyboardType={field.key === "telefono" ? "phone-pad" : "default"}
                  />
                ) : (
                  <Text style={[styles.value, { color: colors.text }]}>
                    {profile[field.key as keyof typeof profile] || "No especificado"}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Cerrar sesión */}
        <Animated.View style={{ opacity: buttonAnim }}>
          <TouchableOpacity style={[styles.logoutButton, { backgroundColor: colors.card }]} onPress={handleLogout}>
            <Icon name="logout" size={20} color="#FF4444" />
            <Text style={[styles.logoutText, { color: "#FF4444" }]}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },

  // Top header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  placeholder: { width: 34 },

  // Avatar
  avatarSection: { alignItems: "center", paddingVertical: 30 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 30, fontWeight: "bold" },
  userName: { fontSize: 24, fontWeight: "bold", marginBottom: 4, textAlign: "center" },
  userEmail: { fontSize: 16, textAlign: "center", color: "#666" },

  // Card
  section: {
    marginHorizontal: 20,
    marginVertical: 10,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    flex: 1,               // << clave para que el título no empuje a los botones
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 10,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },
  cancelButton: { paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  cancelText: { fontSize: 14, fontWeight: "500" },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { color: "#FFFFFF", fontSize: 14, fontWeight: "bold" },

  form: { gap: 20 },
  inputGroup: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600" },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  value: { fontSize: 16, paddingVertical: 8 },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginVertical: 20,
    padding: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  logoutText: { fontSize: 16, fontWeight: "bold" },
});
