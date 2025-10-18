import { supabase } from "../config/supabase";
import { Event } from "../types/events";
import { adaptEventFromDB } from "../utils/eventAdapter";

export const eventService = {
  // 🔄 Obtener todos los eventos activos
  getEvents: async (): Promise<Event[]> => {
    try {
      console.log("🔄 Cargando eventos desde Supabase...");
      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .eq("estado", "activo")
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;

      console.log(`✅ ${data?.length || 0} eventos cargados`);
      return (data || []).map(adaptEventFromDB);
    } catch (error) {
      console.error("❌ Error al cargar eventos:", error);
      throw new Error("No se pudieron cargar los eventos");
    }
  },

  // 🔍 Obtener un evento por ID
  getEventById: async (eventId: string): Promise<Event | null> => {
    try {
      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .eq("id", eventId)
        .single();

      if (error) {
        if (error.code === "PGRST116") return null; // No encontrado
        throw error;
      }

      return data ? adaptEventFromDB(data) : null;
    } catch (error) {
      console.error("❌ Error al obtener evento por ID:", error);
      throw new Error("No se pudo cargar el evento");
    }
  },

  // 🔎 Buscar eventos por texto
  searchEvents: async (query: string): Promise<Event[]> => {
    try {
      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .or(
          `titulo.ilike.%${query}%,lugar.ilike.%${query}%,descripcion.ilike.%${query}%`
        )
        .eq("estado", "activo")
        .order("fecha", { ascending: true });

      if (error) throw error;
      return (data || []).map(adaptEventFromDB);
    } catch (error) {
      console.error("❌ Error al buscar eventos:", error);
      throw new Error("No se pudieron buscar los eventos");
    }
  },

  // 📂 Obtener eventos por categoría
  getEventsByCategory: async (category: string): Promise<Event[]> => {
    try {
      if (category === "all") return eventService.getEvents();

      const { data, error } = await supabase
        .from("eventos")
        .select("*")
        .eq("categoria", category)
        .eq("estado", "activo")
        .order("fecha", { ascending: true });

      if (error) throw error;
      return (data || []).map(adaptEventFromDB);
    } catch (error) {
      console.error("❌ Error al filtrar por categoría:", error);
      throw new Error("No se pudieron obtener los eventos por categoría");
    }
  },

  // ⭐ Obtener eventos favoritos del usuario
  getFavorites: async (userId: string): Promise<Event[]> => {
    try {
      const { data, error } = await supabase
        .from("favoritos")
        .select(`evento:eventos(*)`)
        .eq("usuario_id", userId);

      if (error) throw error;
      return (data || []).map((item: any) => ({
        ...adaptEventFromDB(item.evento),
        esFavorito: true,
      }));
    } catch (error) {
      console.error("❌ Error al obtener favoritos:", error);
      throw new Error("No se pudieron obtener los eventos favoritos");
    }
  },

  // ➕ Agregar a favoritos
  addFavorite: async (userId: string, eventId: string) => {
    try {
      const { error } = await supabase
        .from("favoritos")
        .insert({ usuario_id: userId, evento_id: eventId });

      if (error) throw error;
      console.log("⭐ Evento agregado a favoritos");
    } catch (error) {
      console.error("❌ Error al agregar favorito:", error);
      throw new Error("No se pudo agregar el evento a favoritos");
    }
  },

  // ❌ Eliminar de favoritos
  removeFavorite: async (userId: string, eventId: string) => {
    try {
      const { error } = await supabase
        .from("favoritos")
        .delete()
        .eq("usuario_id", userId)
        .eq("evento_id", eventId);

      if (error) throw error;
      console.log("🗑️ Evento eliminado de favoritos");
    } catch (error) {
      console.error("❌ Error al eliminar favorito:", error);
      throw new Error("No se pudo eliminar el evento de favoritos");
    }
  },

  // ✅ Verificar si un evento es favorito
  isFavorite: async (userId: string, eventId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from("favoritos")
        .select("id")
        .eq("usuario_id", userId)
        .eq("evento_id", eventId)
        .maybeSingle();

      if (error) throw error;
      return !!data;
    } catch (error) {
      console.error("❌ Error al verificar favorito:", error);
      return false;
    }
  },

  // 🆕 Crear nuevo evento (admin)
  createEvent: async (eventData: Partial<Event>) => {
    try {
      const { data, error } = await supabase
        .from("eventos")
        .insert(eventData)
        .select();

      if (error) throw error;
      console.log("✅ Evento creado con éxito");
      return (data || []).map(adaptEventFromDB);
    } catch (error) {
      console.error("❌ Error al crear evento:", error);
      throw new Error("No se pudo crear el evento");
    }
  },

  // ✏️ Actualizar evento (admin)
  updateEvent: async (eventId: string, eventData: Partial<Event>) => {
    try {
      const { data, error } = await supabase
        .from("eventos")
        .update(eventData)
        .eq("id", eventId)
        .select();

      if (error) throw error;
      console.log("✅ Evento actualizado correctamente");
      return (data || []).map(adaptEventFromDB);
    } catch (error) {
      console.error("❌ Error al actualizar evento:", error);
      throw new Error("No se pudo actualizar el evento");
    }
  },

  // 🗑️ Eliminar evento (admin)
  deleteEvent: async (eventId: string) => {
    try {
      const { error } = await supabase
        .from("eventos")
        .delete()
        .eq("id", eventId);

      if (error) throw error;
      console.log("🗑️ Evento eliminado correctamente");
    } catch (error) {
      console.error("❌ Error al eliminar evento:", error);
      throw new Error("No se pudo eliminar el evento");
    }
  },
};
