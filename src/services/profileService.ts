import { supabase } from "../config/supabase";

export const getProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from("usuario")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
  return data;
};
