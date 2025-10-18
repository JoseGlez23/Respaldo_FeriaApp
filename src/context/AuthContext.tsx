import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "../config/supabase";
import { Session } from "@supabase/supabase-js";

/* ==========================================================
   📦 Tipos de datos
========================================================== */
interface UserProfile {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string | null;
  fecha_creacion?: string;
  role?: "admin" | "user";
}

interface AuthContextType {
  session: Session | null;
  user: UserProfile | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (
    email: string,
    password: string,
    userData: Omit<UserProfile, "id" | "fecha_creacion" | "role">
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
  loading: boolean;
  fetchUserProfile: (id: string) => Promise<void>;
  isAdmin: boolean;
}

/* ==========================================================
   ⚙️ Contexto
========================================================== */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  /* ==========================================================
     🔍 Obtener perfil del usuario - CORREGIDO
  ========================================================== */
  const fetchUserProfile = async (id: string) => {
    try {
      console.log("🔍 Buscando perfil para el usuario:", id);
      
      // ✅ PRIMERO verificar si existe en tabla usuario
      const { data: usuarioData, error: usuarioError } = await supabase
        .from("usuario")
        .select("*")
        .eq("id", id)
        .single();

      if (usuarioError) {
        if (usuarioError.code === "PGRST116") {
          console.log("⚠️ Usuario no encontrado en tabla usuario, creando...");
          
          // ✅ Obtener email desde auth.users
          const { data: { user: authUser } } = await supabase.auth.getUser();
          
          if (!authUser) {
            console.error("❌ No hay usuario de autenticación");
            return;
          }

          // ✅ Crear registro en tabla usuario
          const { error: createError } = await supabase
            .from("usuario")
            .insert({
              id: id,
              nombre: "Usuario",
              apellido: "",
              email: authUser.email || "",
              telefono: null
            });

          if (createError) {
            console.error("❌ Error creando usuario:", createError);
            // No lanzar error, intentar cargar de nuevo
            await fetchUserProfile(id);
            return;
          }

          console.log("✅ Usuario creado en tabla usuario");
          
          // ✅ Volver a cargar el usuario creado
          const { data: newUser } = await supabase
            .from("usuario")
            .select("*")
            .eq("id", id)
            .single();

          if (newUser) {
            const role = newUser.email === "admin@feriappgmail.com" ? "admin" : "user";
            const fullProfile = { ...newUser, role };
            console.log("✅ Perfil cargado después de creación:", fullProfile);
            setUser(fullProfile);
          }
          return;
        }
        console.error("❌ Error al obtener usuario:", usuarioError.message);
        return;
      }

      // ✅ Usuario existe en tabla usuario
      const role = usuarioData.email === "admin@feriappgmail.com" ? "admin" : "user";
      const fullProfile = { ...usuarioData, role };
      console.log("✅ Perfil encontrado:", fullProfile);
      setUser(fullProfile);
      
    } catch (err) {
      console.error("❌ Error en fetchUserProfile:", err);
      setUser(null);
    }
  };

  /* ==========================================================
     🔁 Manejar sesión persistente
  ========================================================== */
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        if (session?.user) {
          await fetchUserProfile(session.user.id);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  /* ==========================================================
     🔐 Iniciar sesión
  ========================================================== */
  const signIn = async (email: string, password: string) => {
    console.log("🔐 Iniciando sesión con:", email);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("❌ Error al iniciar sesión:", error.message);
        throw error;
      }

      if (data.user) {
        console.log("✅ Sesión iniciada, cargando perfil...");
        await fetchUserProfile(data.user.id);
        return true;
      }
      return false;
    } catch (err) {
      console.error("⚠️ Error durante signIn:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     📝 Registrar nuevo usuario
  ========================================================== */
  const signUp = async (
    email: string,
    password: string,
    userData: Omit<UserProfile, "id" | "fecha_creacion" | "role">
  ) => {
    console.log("👤 Registrando nuevo usuario:", email);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "festivalapp://login",
        },
      });

      if (error) throw error;
      if (!data.user) throw new Error("No se devolvió el usuario desde Supabase.");

      const { error: insertError } = await supabase.from("usuario").insert({
        id: data.user.id,
        nombre: userData.nombre,
        apellido: userData.apellido,
        email,
        telefono: userData.telefono || null,
      });

      if (insertError) {
        console.error("❌ Error insertando usuario:", insertError);
        // Si falla la inserción, aún así permitir el registro
        console.log("⚠️ Usuario registrado en auth pero no en tabla usuario");
      }

      console.log("✅ Usuario registrado correctamente.");
      // NO cerrar sesión automáticamente
      return true;
    } catch (err) {
      console.error("❌ Error durante registro:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     🚪 Cerrar sesión
  ========================================================== */
  const signOut = async () => {
    console.log("🚪 Cerrando sesión...");
    const { error } = await supabase.auth.signOut();
    if (error) console.error("❌ Error al cerrar sesión:", error.message);
    setUser(null);
  };

  /* ==========================================================
     👑 Verificar si es admin
  ========================================================== */
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        signIn,
        signUp,
        signOut,
        loading,
        fetchUserProfile,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* ==========================================================
   🪄 Hook personalizado
========================================================== */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  return context;
};