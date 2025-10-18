// src/screens/admin/AdminEditEvent.tsx
import React, { useEffect, useState } from "react";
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
import DateTimePicker, {
  AndroidNativeProps,
} from "@react-native-community/datetimepicker";
import { supabase } from "../../config/supabase";

function toYYYYMMDD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
}
function toHHmm(d: Date) {
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export default function AdminEditEvent({ route, navigation }: any) {
  const { event } = route.params;

  const [titulo, setTitulo] = useState(event?.titulo || "");
  const [lugar, setLugar] = useState(event?.lugar || "");

  // Normalizamos fecha/hora desde el evento
  const initialDate = event?.fecha ? new Date(event.fecha) : new Date();
  const [fecha, setFecha] = useState<string>(
    event?.fecha ? String(event.fecha) : toYYYYMMDD(initialDate)
  );

  const initialTime = (() => {
    if (event?.hora) return event.hora;
    const now = new Date();
    return toHHmm(now);
  })();
  const [hora, setHora] = useState<string>(initialTime);

  const [imagenUrl, setImagenUrl] = useState(event?.imagen_url || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Pickers visibles
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // 📡 Realtime: si el evento cambia en BD, refrescamos los campos
  useEffect(() => {
    const channel = supabase
      .channel("realtime-eventos-edit")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "eventos", filter: `id=eq.${event.id}` },
        (payload) => {
          const next = payload.new as any;
          if (next) {
            setTitulo(next.titulo ?? "");
            setLugar(next.lugar ?? "");
            setFecha(next.fecha ?? fecha);
            setHora(next.hora ?? hora);
            setImagenUrl(next.imagen_url ?? "");
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [event.id]);

  // 📸 Elegir imagen de galería
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (res.canceled) return;
    await uploadImage(res.assets[0].uri, res.assets[0].mimeType || "image/jpeg");
  };

  // 📤 Subir imagen SIN blob/BASE64: usamos arrayBuffer()
  const uploadImage = async (uri: string, mime: string) => {
    try {
      setUploading(true);

      // Nombre con carpeta (mejor organización en el bucket)
      const extGuess =
        mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
      const filePath = `events/${event.id}_${Date.now()}.${extGuess}`;

      // Obtener ArrayBuffer desde la URI local (Expo lo soporta)
      const resp = await fetch(uri);
      const arrayBuffer = await resp.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("public")
        .upload(filePath, arrayBuffer, {
          contentType: mime,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("public").getPublicUrl(filePath);
      setImagenUrl(data.publicUrl);
      Alert.alert("✅ Imagen actualizada correctamente");
    } catch (e: any) {
      console.error("❌ Error al subir imagen:", e);
      Alert.alert("❌ Error al subir imagen", e?.message ?? "Error desconocido");
    } finally {
      setUploading(false);
    }
  };

  // 🗓️ Date picker
  const onChangeDate: AndroidNativeProps["onChange"] = (_ev: any, selected?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (selected) setFecha(toYYYYMMDD(selected));
  };

  // ⏰ Time picker
  const onChangeTime: AndroidNativeProps["onChange"] = (_ev: any, selected?: Date) => {
    if (Platform.OS === "android") setShowTimePicker(false);
    if (selected) setHora(toHHmm(selected));
  };

  // ✅ Guardar cambios
  const handleUpdate = async () => {
    try {
      if (!titulo.trim() || !lugar.trim() || !fecha || !hora) {
        Alert.alert("Campos requeridos", "Completa título, lugar, fecha y hora.");
        return;
      }
      setSaving(true);

      const { error } = await supabase
        .from("eventos")
        .update({
          titulo: titulo.trim(),
          lugar: lugar.trim(),
          fecha, // YYYY-MM-DD (texto)
          hora,  // HH:mm (texto)
          imagen_url: imagenUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", event.id);

      if (error) throw error;

      Alert.alert("✅ Éxito", "Evento actualizado correctamente.");
      navigation.goBack();
    } catch (e: any) {
      console.error("❌ Error al actualizar evento:", e);
      Alert.alert("❌ Error", e?.message ?? "No se pudo actualizar el evento");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Evento</Text>
      </View>

      {/* Imagen */}
      <TouchableOpacity style={styles.imageWrapper} onPress={pickImage}>
        {imagenUrl ? (
          <Image source={{ uri: imagenUrl }} style={styles.image} />
        ) : (
          <View style={styles.noImage}>
            <Icon name="image-plus" size={50} color="#aaa" />
            <Text style={{ color: "#999" }}>
              {uploading ? "Subiendo..." : "Subir imagen"}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Campos principales */}
      <View style={styles.field}>
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          value={titulo}
          onChangeText={setTitulo}
          placeholder="Título del evento"
          placeholderTextColor="#999"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Lugar</Text>
        <TextInput
          style={styles.input}
          value={lugar}
          onChangeText={setLugar}
          placeholder="Lugar del evento"
          placeholderTextColor="#999"
        />
      </View>

      {/* Fecha profesional */}
      <View style={styles.field}>
        <Text style={styles.label}>Fecha</Text>
        <TouchableOpacity
          style={styles.pickerButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="calendar-month" size={20} color="#555" />
          <Text style={styles.pickerText}>{fecha}</Text>
        </TouchableOpacity>
      </View>

      {/* Hora profesional */}
      <View style={styles.field}>
        <Text style={styles.label}>Hora</Text>
        <TouchableOpacity
          style={styles.pickerButton}
          onPress={() => setShowTimePicker(true)}
        >
          <Icon name="clock-outline" size={20} color="#555" />
          <Text style={styles.pickerText}>{hora}</Text>
        </TouchableOpacity>
      </View>

      {/* Pickers */}
      {showDatePicker && (
        <DateTimePicker
          mode="date"
          value={
            /\d{4}-\d{2}-\d{2}/.test(fecha)
              ? new Date(fecha + "T00:00:00")
              : new Date()
          }
          onChange={onChangeDate}
          display={Platform.OS === "ios" ? "inline" : "default"}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          mode="time"
          value={
            /\d{2}:\d{2}/.test(hora)
              ? (() => {
                  const d = new Date();
                  const [h, m] = hora.split(":");
                  d.setHours(Number(h || 0));
                  d.setMinutes(Number(m || 0));
                  d.setSeconds(0);
                  d.setMilliseconds(0);
                  return d;
                })()
              : new Date()
          }
          onChange={onChangeTime}
          display={Platform.OS === "ios" ? "inline" : "default"}
          is24Hour
        />
      )}

      {/* Guardar */}
      <TouchableOpacity
        style={[styles.button, (saving || uploading) && { opacity: 0.6 }]}
        disabled={saving || uploading}
        onPress={handleUpdate}
      >
        <Text style={styles.buttonText}>
          {saving ? "Guardando..." : "Guardar Cambios"}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold", marginLeft: 10 },
  imageWrapper: {
    alignSelf: "center",
    width: "100%",
    height: 220,
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  image: { width: "100%", height: "100%" },
  noImage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ccc",
  },
  field: { marginBottom: 15 },
  label: { fontSize: 16, fontWeight: "bold", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pickerText: { fontSize: 16, color: "#111" },
  button: {
    backgroundColor: "#E74C3C",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
