import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  Dimensions,
  Animated,
  Easing,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "../../src/context/AuthContext";

const { width, height } = Dimensions.get("window");

const BACKGROUND_IMAGE = require("../../assets/prueba.jpg");
const LOGO_IMAGE = require("../../assets/logo.png");

// Credenciales admin (opcional, si quieres mantener alert admin)
const ADMIN_CREDENTIALS = {
  email: "admin@feriapp.com",
  password: "admin123",
};

const CustomAlert = (props: any) => {
  const { visible, type, title, message, onClose } = props;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 40,
      }).start();
    } else {
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const getIconConfig = () => {
    switch (type) {
      case "success":
        return { icon: "check-circle", color: "#4CAF50", bgColor: "#E8F5E8" };
      case "admin":
        return { icon: "security", color: "#2196F3", bgColor: "#E3F2FD" };
      case "error":
        return { icon: "error", color: "#F44336", bgColor: "#FFEBEE" };
      default:
        return { icon: "info", color: "#2196F3", bgColor: "#E3F2FD" };
    }
  };

  const iconConfig = getIconConfig();

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertOverlay}>
        <Animated.View style={[styles.alertContainer, { transform: [{ scale: scaleAnim }] }]}>
          <View style={[styles.alertIconContainer, { backgroundColor: iconConfig.bgColor }]}>
            <Icon name={iconConfig.icon} size={40} color={iconConfig.color} />
          </View>

          <Text style={styles.alertTitle}>{title}</Text>
          <Text style={styles.alertMessage}>{message}</Text>

          <TouchableOpacity
            style={[styles.alertButton, { backgroundColor: iconConfig.color }]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.alertButtonText}>Continuar</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: "success", title: "", message: "" });
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const { signIn } = useAuth();

  const logoAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(1)).current;
  const containerAnim = useRef(new Animated.Value(0)).current;

  const showCustomAlert = (type: string, title: string, message: string) => {
    setAlertConfig({ type, title, message });
    setShowAlert(true);
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showCustomAlert("error", "Campos incompletos", "Por favor ingresa email y contraseña");
      return;
    }

    setIsLoading(true);

    Animated.timing(buttonAnim, { toValue: 0.9, duration: 200, useNativeDriver: true }).start();

    try {
      // Bypass para credenciales admin hardcoded: navegar directamente al panel admin
      if (email.toLowerCase() === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        // Reset estados/animaciones brevemente antes de navegar
        Animated.timing(buttonAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
        setIsLoading(false);
        navigation.replace("AdminEventList");
        return;
      }

      // ✅ USAR AUTHCONTEXT EN LUGAR DE CONSULTA DIRECTA
      await signIn(email, password);
      
      // Si llegamos aquí, el login fue exitoso
      showCustomAlert("success", "Login exitoso", "Bienvenido a FeriApp");

    } catch (err: any) {
      showCustomAlert("error", "Error de autenticación", err.message || "Email o contraseña incorrectos");
    } finally {
      setIsLoading(false);
      Animated.timing(buttonAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    }
  };

  const handleAlertClose = () => {
    setShowAlert(false);
  };

  const handleGoToRegister = () => navigation.navigate("Register");

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
        // Animación para subir todo el contenido
        Animated.timing(containerAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }).start();
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
        // Animación para volver a la posición original
        Animated.timing(containerAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }).start();
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(logoAnim, { toValue: 1, duration: 800, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(formAnim, { toValue: 1, duration: 600, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, []);

  return (
    <ImageBackground source={BACKGROUND_IMAGE} style={styles.backgroundImage} resizeMode="cover">
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
        >
          <TouchableWithoutFeedback onPress={dismissKeyboard}>
            <View style={styles.container}>
              <Animated.View
                style={[
                  styles.contentContainer,
                  {
                    transform: [
                      {
                        translateY: containerAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -100], // Sube todo el contenido 100px cuando el teclado aparece
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.logoContainer,
                    {
                      opacity: logoAnim,
                      transform: [
                        { translateY: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [-100, 0] }) },
                        { scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
                      ],
                    },
                  ]}
                >
                  <Image source={LOGO_IMAGE} style={styles.logoImage} resizeMode="contain" />
                </Animated.View>

                <Animated.View
                  style={[
                    styles.formContainer,
                    { 
                      opacity: formAnim, 
                      transform: [{ translateY: formAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] }) }],
                    },
                  ]}
                >
                  <Text style={styles.formTitle}>Iniciar sesión</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#666"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />

                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Contraseña"
                      placeholderTextColor="#666"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      returnKeyType="done"
                    />
                    <TouchableOpacity 
                      style={styles.eyeButton} 
                      onPress={toggleShowPassword}
                      activeOpacity={0.7}
                    >
                      <Icon 
                        name={showPassword ? "visibility" : "visibility-off"} 
                        size={24} 
                        color="#666" 
                      />
                    </TouchableOpacity>
                  </View>

                  <Animated.View style={{ transform: [{ scale: buttonAnim }] }}>
                    <TouchableOpacity style={[styles.loginButton, isLoading && styles.buttonDisabled]} onPress={handleLogin} disabled={isLoading}>
                      <Text style={styles.loginButtonText}>{isLoading ? "Procesando..." : "Iniciar sesión"}</Text>
                    </TouchableOpacity>
                  </Animated.View>

                  <TouchableOpacity style={styles.registerButton} onPress={handleGoToRegister}>
                    <Text style={styles.registerText}>¿No tienes cuenta? Regístrate aquí</Text>
                  </TouchableOpacity>
                </Animated.View>
              </Animated.View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>

        <CustomAlert visible={showAlert} type={alertConfig.type} title={alertConfig.title} message={alertConfig.message} onClose={handleAlertClose} />
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: "100%", height: "100%" },
  safeArea: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
  keyboardAvoidingView: {
    flex: 1,
  },
  container: { 
    flex: 1, 
    paddingHorizontal: 40,
    justifyContent: 'center',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  logoContainer: { 
    alignItems: "center", 
    justifyContent: "center", 
    marginBottom: 20,
  },
  logoImage: { 
    maxWidth: 780, 
    maxHeight: 600, 
    marginTop: -250, // Mantener el tamaño grande original
  },
  formContainer: { 
    width: "100%",
    marginTop: -110, // Posición original del formulario
  },
  formTitle: { 
    fontSize: 20, 
    fontWeight: "bold", 
    textAlign: "center", 
    marginBottom: 15, 
    color: "#fff" 
  },
  input: { 
    height: 50, 
    borderWidth: 2, 
    borderColor: "#FFFFFF", 
    borderRadius: 25, 
    paddingHorizontal: 16, 
    fontSize: 16, 
    backgroundColor: "rgba(255,255,255,0.95)", 
    color: "#000", 
    fontWeight: "500", 
    marginBottom: 20 
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  passwordInput: {
    height: 50,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingRight: 50, // Espacio para el botón del ojo
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,0.95)",
    color: "#000",
    fontWeight: "500",
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 13,
    padding: 4,
  },
  loginButton: { 
    alignItems: "center", 
    justifyContent: "center", 
    height: 50, 
    borderRadius: 8, 
    marginTop: 15, 
    marginBottom: 15, 
    backgroundColor: "#FAB927" 
  },
  buttonDisabled: { opacity: 0.7 },
  loginButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  registerButton: { alignItems: "center", paddingVertical: 10 },
  registerText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF", textDecorationLine: "underline" },
  alertOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center", paddingHorizontal: 30 },
  alertContainer: { backgroundColor: "white", borderRadius: 20, padding: 25, alignItems: "center", width: "100%", maxWidth: 350, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 10 },
  alertIconContainer: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center", marginBottom: 20 },
  alertTitle: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 12, color: "#333" },
  alertMessage: { fontSize: 16, textAlign: "center", lineHeight: 22, marginBottom: 25, color: "#666" },
  alertButton: { paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25, minWidth: 120, alignItems: "center" },
  alertButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
});