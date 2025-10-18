import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 🔗 Credenciales de tu proyecto Supabase
const SUPABASE_URL = 'https://gcjzeiehselkjtfahgfj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjanplaWVoc2Vsa2p0ZmFoZ2ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAwNTk1MjIsImV4cCI6MjA3NTYzNTUyMn0.GVOf1jkB0dM9sTrQHakke1IrpayDxZ2WdzjC3GhDfJ0';

// ✅ Cliente Supabase configurado con soporte Realtime
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10, // 🔥 importante para canales en vivo
    },
  },
});
