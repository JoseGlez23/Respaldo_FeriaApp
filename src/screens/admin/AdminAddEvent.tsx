import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { supabase } from "../../config/supabase";

export default function AdminAddEvent({ navigation }: any) {
  const [titulo, setTitulo] = useState("");
  const [lugar, setLugar] = useState("");
  const [fecha, setFecha] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [imagenUri, setImagenUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 📅 Cambiar fecha
  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) setFecha(selectedDate);
  };

  // 🕐 Cambiar hora
  const onChangeTime = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) setFecha(selectedTime);
  };

  // 🖼️ Elegir imagen desde galería
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImagenUri(result.assets[0].uri);
    }
  };

  // 📤 Subir imagen usando ArrayBuffer (✅ compatible con Expo)
  const uploadImageToSupabase = async (uri: string) => {
    const fileName = `evento_${Date.now()}.jpg`;

    // Leemos el archivo como ArrayBuffer
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error } = await supabase.storage
      .from("eventos")
      .upload(fileName, uint8Array, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) throw error;

    const { data } = supabase.storage.from("eventos").getPublicUrl(fileName);
    return data.publicUrl;
  };

  // 🛠️ Crear evento
  const handleAdd = async () => {
    if (!titulo || !lugar || !imagenUri) {
      Alert.alert("❌ Campos incompletos", "Por favor completa todos los campos.");
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Subimos la imagen
      const imageUrl = await uploadImageToSupabase(imagenUri);

      // 2️⃣ Insertamos en Supabase
      const { error } = await supabase.from("eventos").insert([
        {
          titulo,
          lugar,
          fecha: fecha.toISOString().split("T")[0],
          hora: fecha.toTimeString().split(" ")[0],
          imagen_url: imageUrl,
          precio: 0
        },
      ]);

      if (error) throw error;

      Alert.alert("✅ Éxito", "Evento agregado correctamente.");
      navigation.goBack();
    } catch (err) {
      console.error("❌ Error al agregar evento:", err);
      Alert.alert("Error", "No se pudo agregar el evento.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* 🔙 Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agregar Evento</Text>
      </View>

      {/* 🖼️ Imagen */}
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imagenUri ? (
          <Image source={{ uri: imagenUri }} style={styles.image} />
        ) : (
          <View style={styles.noImage}>
            <Icon name="image-plus" size={40} color="#888" />
            <Text style={{ color: "#888" }}>Subir imagen</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* ✏️ Título */}
      <View style={styles.inputCard}>
        <Icon name="pencil-outline" size={24} color="#ff6b6b" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Título del evento"
          placeholderTextColor="#aaa"
          value={titulo}
          onChangeText={setTitulo}
        />
      </View>

      {/* 📍 Lugar */}
      <View style={styles.inputCard}>
        <Icon name="map-marker-outline" size={24} color="#ff6b6b" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Lugar del evento"
          placeholderTextColor="#aaa"
          value={lugar}
          onChangeText={setLugar}
        />
      </View>

      {/* 📅 Fecha */}
      <TouchableOpacity style={styles.inputCard} onPress={() => setShowDatePicker(true)}>
        <Icon name="calendar" size={24} color="#ff6b6b" style={styles.icon} />
        <Text style={styles.input}>Fecha: {fecha.toLocaleDateString()}</Text>
      </TouchableOpacity>

      {/* 🕐 Hora */}
      <TouchableOpacity style={styles.inputCard} onPress={() => setShowTimePicker(true)}>
        <Icon name="clock-outline" size={24} color="#ff6b6b" style={styles.icon} />
        <Text style={styles.input}>
          Hora: {fecha.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </TouchableOpacity>

      {/* DateTimePickers */}
      {showDatePicker && (
        <DateTimePicker
          value={fecha}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onChangeDate}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={fecha}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onChangeTime}
        />
      )}

      {/* 📤 Botón */}
      <TouchableOpacity style={styles.addButton} onPress={handleAdd} disabled={loading}>
        <Text style={styles.addText}>{loading ? "Agregando..." : "Agregar Evento"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  headerTitle: { fontSize: 20, fontWeight: "bold", marginLeft: 15, color: "#000" },

  imagePicker: {
    backgroundColor: "#f0f0f0",
    borderRadius: 15,
    overflow: "hidden",
    marginBottom: 20,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
  },
  image: { width: "100%", height: "100%" },
  noImage: { justifyContent: "center", alignItems: "center" },

  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    elevation: 2,
    marginBottom: 15,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16, color: "#000", paddingVertical: 10 },

  addButton: {
    backgroundColor: "#E74C3C",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  addText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
