export type PreferenciaTema = 'sistema' | 'claro' | 'oscuro';

const CLAVE_TEMA = 'panini-tema';

function esPreferenciaTema(valor: string | null): valor is PreferenciaTema {
  return valor === 'sistema' || valor === 'claro' || valor === 'oscuro';
}

/** Preferencia guardada; "sistema" si no hay (primera visita) o el almacenamiento falla. */
export function leerPreferenciaTema(): PreferenciaTema {
  try {
    const guardado = window.localStorage.getItem(CLAVE_TEMA);
    return esPreferenciaTema(guardado) ? guardado : 'sistema';
  } catch {
    return 'sistema';
  }
}

/** Valor de `data-theme` en <html>; `null` = sin atributo, manda el sistema operativo (tema.css). */
export function atributoTema(preferencia: PreferenciaTema): 'light' | 'dark' | null {
  if (preferencia === 'claro') return 'light';
  if (preferencia === 'oscuro') return 'dark';
  return null;
}

export function aplicarPreferenciaTema(preferencia: PreferenciaTema): void {
  const atributo = atributoTema(preferencia);
  if (atributo) document.documentElement.dataset.theme = atributo;
  else document.documentElement.removeAttribute('data-theme');
}

export function guardarPreferenciaTema(preferencia: PreferenciaTema): void {
  try {
    window.localStorage.setItem(CLAVE_TEMA, preferencia);
  } catch {
    // El tema seguirá aplicado durante esta visita aunque el almacenamiento esté bloqueado.
  }
  aplicarPreferenciaTema(preferencia);
}

export function inicializarTema(): void {
  aplicarPreferenciaTema(leerPreferenciaTema());
}
