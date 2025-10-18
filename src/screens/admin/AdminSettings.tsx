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
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../config/supabase";

export default function AdminSettings() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { user, signOut, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState({ nombre: "", email: "", telefono: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState(profile);
  const [loading, setLoading] = useState(false);

  // 🎞️ Animaciones
  const headerAnim = useRef(new Animated.Value(0)).current;
  const avatarAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  // 🔧 Helpers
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

  // 📤 Cargar datos del admin
  const loadAdminProfile = () => {
    if (!user) return;
    const nombreCompleto = `${user.nombre || ""} ${user.apellido || ""}`.trim();
    const adminProfile = {
      nombre: nombreCompleto,
      email: user.email,
      telefono: formatPhoneNumber(user.telefono) || "No especificado",
    };
    setProfile(adminProfile);
    setTempProfile(adminProfile);
    setLoading(false);
  };

  useEffect(() => {
    loadAdminProfile();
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

  // 💾 Guardar cambios
  const handleSave = async () => {
    try {
      if (!user?.id) return Alert.alert("Error", "Administrador no identificado");
      setLoading(true);

      const nameParts = (tempProfile.nombre || "").trim().split(/\s+/);
      const firstName = nameParts.shift() || "";
      const lastName = nameParts.join(" ");
      const cleanedPhone = (tempProfile.telefono || "").replace(/\D/g, "");

      const { error } = await supabase
        .from("administrador") // 👈 Asegúrate que esta tabla sea la de administradores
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
      Alert.alert("✅ Éxito", "Datos actualizados correctamente");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo actualizar la información");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
  };

  const handleChange = (field: keyof typeof tempProfile, value: string) => {
    if (field === "telefono") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      const formatted = formatPhoneNumber(digits);
      setTempProfile((p) => ({ ...p, telefono: formatted }));
      return;
    }
    setTempProfile((p) => ({ ...p, [field]: value }));
  };

  const handleLogout = async () => {
    Alert.alert("Cerrar Sesión", "¿Quieres cerrar sesión?", [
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
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando datos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 🔙 Header */}
      <Animated.View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configuración del Administrador</Text>
        <View style={styles.placeholder} />
      </Animated.View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* 👤 Avatar */}
        <Animated.View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(profile.nombre || "A D")}</Text>
          </View>
          <Text style={styles.userName}>{profile.nombre || "Administrador"}</Text>
          <Text style={styles.userEmail}>{profile.email}</Text>
        </Animated.View>

        {/* ✏️ Formulario */}
        <Animated.View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Información Personal</Text>

            {!isEditing ? (
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <Icon name="edit" size={20} color="#2563eb" />
              </TouchableOpacity>
            ) : (
              <View style={styles.actionsRow}>
                <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  style={[styles.saveButton, { backgroundColor: "#2563eb" }]}
                  disabled={loading}
                >
                  <Text style={styles.saveText}>{loading ? "Guardando..." : "Guardar"}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.form}>
            {[{ key: "nombre", label: "Nombre completo" }, { key: "email", label: "Correo" }, { key: "telefono", label: "Teléfono" }].map(
              (field) => (
                <View key={field.key} style={styles.inputGroup}>
                  <Text style={styles.label}>{field.label}</Text>
                  {isEditing && field.key !== "email" ? (
                    <TextInput
                      style={styles.input}
                      value={tempProfile[field.key as keyof typeof tempProfile]}
                      onChangeText={(v) => handleChange(field.key as keyof typeof tempProfile, v)}
                      keyboardType={field.key === "telefono" ? "phone-pad" : "default"}
                    />
                  ) : (
                    <Text style={styles.value}>
                      {profile[field.key as keyof typeof profile] || "No especificado"}
                    </Text>
                  )}
                </View>
              )
            )}
          </View>
        </Animated.View>

        {/* 🔐 Cerrar sesión */}
        <Animated.View style={{ opacity: buttonAnim }}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Icon name="logout" size={20} color="#FF4444" />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1 },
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
  avatarSection: { alignItems: "center", paddingVertical: 30 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#2563eb20",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 30, fontWeight: "bold", color: "#2563eb" },
  userName: { fontSize: 24, fontWeight: "bold", marginBottom: 4, textAlign: "center" },
  userEmail: { fontSize: 16, textAlign: "center", color: "#666" },
  section: {
    marginHorizontal: 20,
    marginVertical: 10,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#fff",
    elevation: 2,
  },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  sectionTitle: { flex: 1, fontSize: 18, fontWeight: "bold", marginRight: 10 },
  actionsRow: { flexDirection: "row", alignItems: "center" },
  cancelButton: { paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  cancelText: { fontSize: 14, fontWeight: "500" },
  saveButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  saveText: { color: "#FFFFFF", fontSize: 14, fontWeight: "bold" },
  form: { gap: 20 },
  inputGroup: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderColor: "#ddd",
  },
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
    backgroundColor: "#fff",
    elevation: 2,
  },
  logoutText: { fontSize: 16, fontWeight: "bold" },
});
