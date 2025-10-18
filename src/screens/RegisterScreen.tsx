import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ImageBackground,
  Dimensions,
  ScrollView,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "../context/AuthContext";

const { width, height } = Dimensions.get("window");

const BACKGROUND_IMAGE = require("../../assets/prueba.jpg");
const LOGO_IMAGE = require("../../assets/logo.png");

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    contraseña: "",
    confirmContraseña: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { signUp } = useAuth();

  const logoAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(1)).current;

  // ✅ Función para validar números mexicanos
  const validateMexicanPhone = (phone: string) => {
    if (!phone) return true; // Opcional
    
    // Remover espacios, guiones, paréntesis
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    
    // Validar formatos mexicanos:
    // - 10 dígitos: 5512345678, 3312345678, etc.
    // - Con lada: 52 55 1234 5678
    // - Con +52: +52 55 1234 5678
    const mexicanPattern = /^(\+52\s?)?(1\s?)?([2-9]\d{1}\s?)?\d{4}\s?\d{4}$/;
    
    return mexicanPattern.test(cleanPhone);
  };

  // ✅ Función para formatear número mientras escribe
  const formatPhoneNumber = (text: string) => {
    // Remover todo excepto números
    const numbers = text.replace(/\D/g, '');
    
    // Aplicar formato según la longitud
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 6) {
      return numbers.replace(/(\d{3})(\d{0,3})/, '$1 $2');
    } else if (numbers.length <= 10) {
      return numbers.replace(/(\d{3})(\d{3})(\d{0,4})/, '$1 $2 $3');
    } else {
      return numbers.replace(/(\d{2})(\d{2})(\d{4})(\d{0,4})/, '+$1 $2 $3 $4');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    // ✅ Aplicar formato automático si es el campo teléfono
    if (field === "telefono") {
      const formattedValue = formatPhoneNumber(value);
      setFormData(prev => ({ ...prev, [field]: formattedValue }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleRegister = async () => {
    const { nombre, apellido, email, contraseña, confirmContraseña, telefono } = formData;

    // 🔹 Validaciones simplificadas
    if (!nombre || !apellido || !email || !contraseña) {
      Alert.alert("Error", "Completa todos los campos obligatorios");
      return;
    }

    if (contraseña !== confirmContraseña) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    if (contraseña.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (!email.includes("@")) {
      Alert.alert("Error", "Ingresa un email válido");
      return;
    }

    // ✅ VALIDACIÓN: Número mexicano
    if (telefono && !validateMexicanPhone(telefono)) {
      Alert.alert(
        "Número inválido", 
        "Ingresa un número mexicano válido:\n\n• 10 dígitos: 5512345678\n• Con lada: 52 55 1234 5678\n• Con +52: +52 55 1234 5678\n\nEjemplos válidos:\n• 5512345678\n• 55 1234 5678\n• +52 55 1234 5678"
      );
      return;
    }

    setIsLoading(true);

    try {
      await signUp(email, contraseña, {
        nombre,
        apellido,
        email,
        telefono: telefono || null,
      });

      // ✅ MENSAJE DE CONFIRMACIÓN DE EMAIL
      Alert.alert(
        "✅ ¡Cuenta creada exitosamente!", 
        `Hemos enviado un enlace de confirmación a:\n\n${email}\n\n📧 Por favor revisa tu bandeja de entrada y haz clic en el enlace para verificar tu cuenta.`,
        [
          {
            text: "Ir al Login",
            onPress: () => navigation.replace("Login")
          }
        ]
      );
      
    } catch (error) {
      Alert.alert("Error", error.message || "Error al crear la cuenta");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(formAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, []);

  return (
    <ImageBackground source={BACKGROUND_IMAGE} style={styles.backgroundImage} resizeMode="cover">
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.logoContainer, {
            opacity: logoAnim,
            transform: [
              { translateY: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [-100, 0] }) },
              { scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
            ]
          }]}>
            <Image source={LOGO_IMAGE} style={styles.logoImage} resizeMode="contain" />
          </Animated.View>

          <Animated.View style={[styles.formContainer, { opacity: formAnim, transform: [{ translateY: formAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] }) }] }]}>
            <Text style={styles.title}>Crear Cuenta</Text>

            <View style={styles.rowContainer}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Nombre"
                value={formData.nombre}
                onChangeText={text => handleInputChange("nombre", text)}
              />
              <TextInput
                style={[styles.input, { flex: 1, marginLeft: 10 }]}
                placeholder="Apellido"
                value={formData.apellido}
                onChangeText={text => handleInputChange("apellido", text)}
              />
            </View>

            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              value={formData.email}
              onChangeText={text => handleInputChange("email", text)}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="Teléfono (opcional)"
              value={formData.telefono}
              onChangeText={text => handleInputChange("telefono", text)}
              keyboardType="phone-pad"
              maxLength={16} // ✅ Limitar longitud
            />

            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, { paddingRight: 50 }]}
                placeholder="Contraseña"
                value={formData.contraseña}
                onChangeText={text => handleInputChange("contraseña", text)}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(!showPassword)}>
                <Icon name={showPassword ? "visibility" : "visibility-off"} size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, { paddingRight: 50 }]}
                placeholder="Confirmar Contraseña"
                value={formData.confirmContraseña}
                onChangeText={text => handleInputChange("confirmContraseña", text)}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity style={styles.eyeButton} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Icon name={showConfirmPassword ? "visibility" : "visibility-off"} size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.registerButton} onPress={handleRegister} disabled={isLoading}>
              <Text style={styles.registerButtonText}>{isLoading ? "Creando cuenta..." : "Crear cuenta"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate("Login")}>
              <Text style={styles.loginText}>¿Ya tienes cuenta? Inicia sesión</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: "100%", height: "100%" },
  safeArea: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 40 },
  logoContainer: { alignItems: "center", justifyContent: "center", marginTop: 120 },
  logoImage: { maxWidth: 780, maxHeight: 600, marginTop: -250 },
  formContainer: { width: "100%", marginTop: -80, marginBottom: 40 },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 30, color: "#fff" },
  rowContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  input: { height: 50, borderWidth: 2, borderColor: "#FFFFFF", borderRadius: 25, paddingHorizontal: 16, fontSize: 16, backgroundColor: "rgba(255,255,255,0.95)", color: "#000", fontWeight: "500", marginBottom: 15 },
  passwordContainer: { position: "relative", marginBottom: 15 },
  eyeButton: { position: "absolute", right: 16, top: 15, padding: 5 },
  registerButton: { alignItems: "center", justifyContent: "center", height: 50, borderRadius: 8, marginTop: 10, marginBottom: 20, backgroundColor: "#FAB927" },
  registerButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  loginLink: { alignItems: "center", paddingVertical: 10 },
  loginText: { fontSize: 16, fontWeight: "600", color: "#fff", textDecorationLine: "underline" },
});