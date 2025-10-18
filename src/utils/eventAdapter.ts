import { Event } from '../types/events';

export const adaptEventFromDB = (dbEvent: any): Event => {
  return {
    id: dbEvent.id,
    titulo: dbEvent.titulo || "Evento sin título",
    lugar: dbEvent.lugar || "Ubicación no especificada",

    // 🖼️ Construimos la URL completa de la imagen
    imagen_url: dbEvent.imagen_url
      ? dbEvent.imagen_url.startsWith("http")
        ? dbEvent.imagen_url
        : `https://gcjzeiehselkjtfahgfj.supabase.co/storage/v1/object/public/eventos/${dbEvent.imagen_url}`
      : "",

    fecha: dbEvent.fecha ? String(dbEvent.fecha) : "", // ✅ Aseguramos que sea string
    hora: dbEvent.hora ? String(dbEvent.hora) : "",   // ✅ Convertir time a string
    precio: dbEvent.precio ? Number(dbEvent.precio) : 0, // ✅ Convertir numeric a number
    categoria: dbEvent.categoria || "General",
    descripcion: dbEvent.descripcion || "",
    horario: dbEvent.hora ? dbEvent.hora.substring(0, 5) : "00:00", // ✅ Evita error si no hay hora
    esFavorito: false
  };
};
