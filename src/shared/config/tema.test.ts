import { afterEach, describe, expect, it } from 'vitest';
import {
  aplicarPreferenciaTema,
  atributoTema,
  guardarPreferenciaTema,
  leerPreferenciaTema,
} from './tema';

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('tema', () => {
  it('la primera visita es sistema y no pone atributo', () => {
    expect(leerPreferenciaTema()).toBe('sistema');
    aplicarPreferenciaTema(leerPreferenciaTema());
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('traduce la preferencia al atributo data-theme', () => {
    expect(atributoTema('sistema')).toBeNull();
    expect(atributoTema('claro')).toBe('light');
    expect(atributoTema('oscuro')).toBe('dark');
  });

  it('guarda y aplica la elección; volver a sistema quita el atributo', () => {
    guardarPreferenciaTema('oscuro');
    expect(localStorage.getItem('panini-tema')).toBe('oscuro');
    expect(document.documentElement.dataset.theme).toBe('dark');
    guardarPreferenciaTema('sistema');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('ignora valores guardados inválidos', () => {
    localStorage.setItem('panini-tema', 'morado');
    expect(leerPreferenciaTema()).toBe('sistema');
  });
});
