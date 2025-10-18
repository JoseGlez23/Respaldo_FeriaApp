export interface Event {
  id: string;
  titulo: string;
  lugar: string;
  imagen_url: string;
  imagen?: any; // Para compatibilidad con componentes existentes
  fecha: string; // DATE de PostgreSQL
  precio: number; // NUMERIC de PostgreSQL → number
  categoria: string;
  descripcion?: string;
  hora?: string; // TIME de PostgreSQL
  horario?: string; // Para mostrar en UI
  estado?: string;
  entradas_totales?: number;
  entradas_vendidas?: number;
  esFavorito?: boolean;
}

export interface EventCategory {
  id: string;
  nombre: string;
  icono: string;
}