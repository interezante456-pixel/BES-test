import { create } from 'zustand';
import api from '@/lib/api';

export interface DashboardStats {
  totalEmpresas: number;
  empresasSunat?: number;
  empresasSunafil?: number;
  totalNotificaciones: number;
  sinLeer: number;
  sinLeerSunat?: number;
  sinLeerSunafil?: number;
  sinPdf: number;
  totalPeligrosas?: number;
  totalNormales?: number;
  rankingEmpresas: {
    id: string;
    ruc: string;
    razonSocial: string;
    estadoConexion: string;
    totalNotificaciones: number;
    sinPdf: number;
  }[];
  sincroPorDia: { fecha: string; cantidad: number; peligrosas?: number; normales?: number }[];
  historicoMensual?: { mesKey: string; mesNombre: string; cantidad: number; peligrosas: number; normales: number }[];
}

interface NotificationState {
  sinLeer: number;
  sinLeerSunafil: number;
  stats: DashboardStats | null;
  statsLoading: boolean;
  fetchStats: (force?: boolean) => Promise<void>;
  decrementSinLeer: (origen?: 'SUNAT' | 'SUNAFIL') => void;
  setSinLeer: (count: number, origen?: 'SUNAT' | 'SUNAFIL') => void;
}

// Deduplica peticiones concurrentes a /estadisticas entre layout y dashboard
let inFlightStatsPromise: Promise<void> | null = null;
let lastStatsFetchAt = 0;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  sinLeer: 0,
  sinLeerSunafil: 0,
  stats: null,
  statsLoading: false,
  fetchStats: async (force = false) => {
    const now = Date.now();
    if (!force && get().stats && now - lastStatsFetchAt < 5000) {
      return;
    }
    if (inFlightStatsPromise) {
      return inFlightStatsPromise;
    }

    if (!get().stats) {
      set({ statsLoading: true });
    }

    inFlightStatsPromise = api
      .get('/estadisticas')
      .then((res) => {
        lastStatsFetchAt = Date.now();
        set({
          stats: res.data,
          sinLeer: res.data?.sinLeerSunat ?? res.data?.sinLeer ?? 0,
          sinLeerSunafil: res.data?.sinLeerSunafil ?? 0,
          statsLoading: false,
        });
      })
      .catch((error) => {
        console.error('Error fetching notification stats:', error);
        set({ statsLoading: false });
      })
      .finally(() => {
        inFlightStatsPromise = null;
      });

    return inFlightStatsPromise;
  },
  decrementSinLeer: (origen = 'SUNAT') =>
    set((state) =>
      origen === 'SUNAFIL'
        ? { sinLeerSunafil: Math.max(0, state.sinLeerSunafil - 1) }
        : { sinLeer: Math.max(0, state.sinLeer - 1) },
    ),
  setSinLeer: (count, origen = 'SUNAT') =>
    set(origen === 'SUNAFIL' ? { sinLeerSunafil: count } : { sinLeer: count }),
}));
