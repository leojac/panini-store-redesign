import { afterEach, describe, expect, it } from 'vitest';
import { parseLatency, readEnv } from './env';
import { getConfig } from './runtime';

afterEach(() => {
  delete window.__APP_CONFIG__;
});

describe('getConfig', () => {
  it('prefiere la configuración de runtime', () => {
    window.__APP_CONFIG__ = { CLAVE_PRUEBA: '  valor  ' };
    expect(getConfig('CLAVE_PRUEBA', 'otro')).toBe('valor');
  });

  it('usa el fallback cuando no hay valor o está vacío', () => {
    expect(getConfig('NO_EXISTE', 'por-defecto')).toBe('por-defecto');
    window.__APP_CONFIG__ = { VACIA: '   ' };
    expect(getConfig('VACIA', 'por-defecto')).toBe('por-defecto');
  });
});

describe('parseLatency', () => {
  it.each([
    ['0', 0],
    ['120.6', 121],
    ['abc', 350],
    ['-5', 350],
    ['', 0],
  ])('interpreta %j como %d', (entrada, esperado) => {
    expect(parseLatency(entrada)).toBe(esperado);
  });
});

describe('readEnv', () => {
  it('lee nombre y latencia desde la configuración de runtime', () => {
    window.__APP_CONFIG__ = { VITE_APP_NAME: 'Mi Tienda', VITE_MOCK_LATENCY_MS: '10' };
    expect(readEnv()).toEqual({ appName: 'Mi Tienda', mockLatencyMs: 10 });
  });

  it('tiene valores por defecto', () => {
    expect(readEnv().appName).toBe('Panini Store Redesign');
  });
});
