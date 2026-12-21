import { getConfig } from './runtime';

export interface Env {
  /** Nombre visible de la tienda. */
  appName: string;
  /** Latencia simulada de la API mock, en milisegundos. */
  mockLatencyMs: number;
}

export function parseLatency(value: string, fallback = 350): number {
  const numero = Number(value);
  return Number.isFinite(numero) && numero >= 0 ? Math.round(numero) : fallback;
}

export function readEnv(): Env {
  return {
    appName: getConfig('VITE_APP_NAME', 'Panini Store Redesign'),
    mockLatencyMs: parseLatency(getConfig('VITE_MOCK_LATENCY_MS', '350')),
  };
}

export const env: Env = readEnv();
