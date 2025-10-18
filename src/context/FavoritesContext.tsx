import React, { createContext, useContext, useState, useEffect } from "react";
import { Event } from "../types/events";
import { useAuth } from "./AuthContext";
import { eventService } from "../services/eventService";

interface FavoritesContextType {
  favorites: Event[];
  addToFavorites: (event: Event) => void;
  removeFromFavorites: (eventId: string) => void;
  isFavorite: (eventId: string) => boolean;
  toggleFavorite: (event: Event) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Event[]>([]);
  const { user } = useAuth();

  // Cargar favoritos cuando el usuario cambie
  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setFavorites([]);
    }
  }, [user]);

  const loadFavorites = async () => {
    if (!user) return;
    
    try {
      const userFavorites = await eventService.getFavorites(user.id);
      setFavorites(userFavorites);
    } catch (error) {
      console.error('Error cargando favoritos:', error);
    }
  };

  const addToFavorites = async (event: Event) => {
    if (!user) {
      // Si no hay usuario, mantener el comportamiento local
      setFavorites(prev => [...prev, { ...event, esFavorito: true }]);
      return;
    }

    try {
      await eventService.addFavorite(user.id, event.id);
      setFavorites(prev => [...prev, { ...event, esFavorito: true }]);
    } catch (error) {
      console.error('Error agregando a favoritos:', error);
      // Fallback al comportamiento local
      setFavorites(prev => [...prev, { ...event, esFavorito: true }]);
    }
  };

  const removeFromFavorites = async (eventId: string) => {
    if (!user) {
      // Si no hay usuario, mantener el comportamiento local
      setFavorites(prev => prev.filter(fav => fav.id !== eventId));
      return;
    }

    try {
      await eventService.removeFavorite(user.id, eventId);
      setFavorites(prev => prev.filter(fav => fav.id !== eventId));
    } catch (error) {
      console.error('Error eliminando de favoritos:', error);
      // Fallback al comportamiento local
      setFavorites(prev => prev.filter(fav => fav.id !== eventId));
    }
  };

  const isFavorite = (eventId: string) => {
    return favorites.some(fav => fav.id === eventId);
  };

  const toggleFavorite = async (event: Event) => {
    if (isFavorite(event.id)) {
      await removeFromFavorites(event.id);
    } else {
      await addToFavorites(event);
    }
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      toggleFavorite,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return context;
};