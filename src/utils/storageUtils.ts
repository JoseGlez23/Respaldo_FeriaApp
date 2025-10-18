// src/utils/storageUtils.ts
import { supabase } from '../config/supabase';

export const getEventImageUrl = (imagePath: string): string => {
  const { data } = supabase.storage
    .from('eventos')
    .getPublicUrl(imagePath);
  
  return data.publicUrl;
};

export const formatEventDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatEventTime = (timeString: string): string => {
  return timeString.substring(0, 5);
};

export const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};