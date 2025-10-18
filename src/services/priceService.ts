import { supabase } from "../config/supabase";

export const priceService = {
  getPrices: async () => {
    const { data, error } = await supabase
      .from("precios") // 👈 nombre exacto de la tabla en tu BD
      .select("tipo, precio");

    if (error) {
      console.error("❌ Error al obtener precios:", error.message);
      return {};
    }

    // ✅ Mapeamos correctamente a un objeto usable
    const prices: Record<string, number> = {};
    data?.forEach((row) => {
      const tipo = row.tipo?.toLowerCase();
      if (tipo && row.precio) {
        prices[tipo] = Number(row.precio);
      }
    });

    return prices;
  },
};
