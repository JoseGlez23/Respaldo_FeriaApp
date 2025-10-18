import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  // 🛠️ Cargar variables de entorno y secretos
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const CRON_SECRET = Deno.env.get("Authorization"); // <- Secreto guardado en Edge Secrets

  // 🧰 Validar autorización del cron job
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || authHeader !== CRON_SECRET) {
    return new Response(
      JSON.stringify({
        code: 401,
        message: "Unauthorized - Missing or invalid Authorization header",
        received: authHeader || "none",
      }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  // 📦 Inicializar cliente de Supabase
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  // 📆 Calcular el límite de 48 horas
  const expirationTime = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

  // 🔍 Obtener reservas que están pendientes y ya expiraron
  const { data: expiredReservations, error } = await supabase
    .from("reservas")
    .select("*")
    .lte("created_at", expirationTime)
    .eq("estado", "pendiente");

  if (error) {
    console.error("❌ Error al obtener reservas:", error);
    return new Response(
      JSON.stringify({ error: "Error al obtener reservas", details: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let cancelCount = 0;

  // 🔁 Cancelar cada reserva expirada y devolver el stock
  for (const reserva of expiredReservations || []) {
    const { error: updateError } = await supabase
      .from("reservas")
      .update({ estado: "cancelada" })
      .eq("id", reserva.id);

    if (updateError) {
      console.error(`❌ Error al cancelar reserva ${reserva.id}:`, updateError.message);
      continue;
    }

    // 🧮 Llamar función RPC para devolver el stock
    const { error: stockError } = await supabase.rpc("incrementar_stock", {
      tipo_boleto: reserva.tipo,
      cantidad: reserva.cantidad,
    });

    if (stockError) {
      console.error(`⚠️ Error al devolver stock para ${reserva.id}:`, stockError.message);
      continue;
    }

    cancelCount++;
  }

  // ✅ Responder al cron job
  return new Response(
    JSON.stringify({
      message: `✅ ${cancelCount} reservas canceladas automáticamente.`,
      totalExpiradas: expiredReservations?.length || 0,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
