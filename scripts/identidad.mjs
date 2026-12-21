#!/usr/bin/env node
/**
 * Genera la identidad visual de un proyecto con la paleta compartida (tema.css):
 *   public/favicon.svg   cuadro violeta (--color-accion) con un icono Lucide o iniciales en blanco
 *   public/og-image.jpg  imagen para compartir 1200×630 (Open Graph / redes sociales)
 *
 * Se copia a `scripts/identidad.mjs` y se ejecuta desde la raíz del proyecto (usa `sharp`):
 *   node scripts/identidad.mjs --nombre "ArchivoKit" --etiqueta "HERRAMIENTAS" \
 *     --descripcion "Comprime, convierte y organiza tus archivos." --icono file-archive
 *   node scripts/identidad.mjs --nombre "Leonardo Morales" --iniciales LM ...
 *
 * --icono es el nombre en kebab-case de un icono de Lucide (el que lleva el logo de la cabecera);
 * se lee de `lucide-static`, `lucide-react` o `@lucide/astro` en node_modules.
 *
 * Proyectos con marca propia (un rediseño de una marca real) pasan sus colores en hexadecimal:
 *   --color (fondo del logo), --color-contenido (icono), --color-acento (etiqueta y detalle),
 *   --color-fondo y --color-superficie (degradado de la imagen para compartir).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const PALETA = {
  accion: '#5149c8',
  fondo: '#14151c',
  superficie: '#302e4b',
  acento: '#aaa3ff',
  texto: '#f2f2f8',
  secundario: '#b0b3c2',
  contenido: '#fff',
};
const FUENTE = "'Segoe UI', Inter, 'Helvetica Neue', Arial, sans-serif";

const { values: opciones } = parseArgs({
  options: {
    nombre: { type: 'string' },
    etiqueta: { type: 'string', default: '' },
    descripcion: { type: 'string', default: '' },
    detalle: { type: 'string', default: '' },
    icono: { type: 'string' },
    iniciales: { type: 'string' },
    salida: { type: 'string', default: 'public' },
    // Solo para proyectos con marca propia (p. ej. un rediseño): sustituyen la paleta compartida.
    color: { type: 'string' },
    'color-contenido': { type: 'string' },
    'color-acento': { type: 'string' },
    'color-fondo': { type: 'string' },
    'color-superficie': { type: 'string' },
  },
});

const HEX = /^#[0-9a-f]{3,8}$/i;
for (const [opcion, clave] of [
  ['color', 'accion'],
  ['color-contenido', 'contenido'],
  ['color-acento', 'acento'],
  ['color-fondo', 'fondo'],
  ['color-superficie', 'superficie'],
]) {
  const valor = opciones[opcion];
  if (valor === undefined) continue;
  if (!HEX.test(valor)) {
    console.error(`--${opcion} debe ser un color hexadecimal (#153a8f).`);
    process.exit(1);
  }
  PALETA[clave] = valor;
}

if (!opciones.nombre || (!opciones.icono && !opciones.iniciales)) {
  console.error(
    'Uso: --nombre "Proyecto" (--icono nombre-lucide | --iniciales AB) [--etiqueta] [--descripcion] [--detalle]',
  );
  process.exit(1);
}

const escapar = (texto) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Busca el SVG del icono en los paquetes de Lucide instalados y devuelve sus nodos internos. */
function nodosIcono(nombre) {
  const candidatos = [
    join('node_modules', 'lucide-static', 'icons', `${nombre}.svg`),
    join('node_modules', 'lucide-react', 'dist', 'esm', 'icons', `${nombre}.js`),
    join('node_modules', 'lucide-react', 'dist', 'esm', 'icons', `${nombre}.mjs`),
    join('node_modules', '@lucide', 'astro', 'dist', 'icons', `${nombre}.js`),
    join('node_modules', '@lucide', 'astro', 'src', 'icons', `${nombre}.ts`),
  ];
  const archivo = candidatos.find((ruta) => existsSync(ruta));
  if (!archivo) throw new Error(`No encontré el icono "${nombre}" de Lucide en node_modules.`);
  const fuente = readFileSync(archivo, 'utf8');
  if (archivo.endsWith('.svg')) return fuente.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>[\s\S]*$/g, '');
  // Paquetes JS: ["path", { d: "...", key: "..." }] o ["path",{"d":"..."}]
  const nodos = [...fuente.matchAll(/\[\s*"(\w+)",\s*\{([^}]*)\}/g)].map(([, etiqueta, attrs]) => {
    const pares = [...attrs.matchAll(/"?([\w-]+)"?:\s*"([^"]*)"/g)]
      .filter(([, clave]) => clave !== 'key')
      .map(([, clave, valor]) => `${clave}="${valor}"`);
    return `<${etiqueta} ${pares.join(' ')}/>`;
  });
  if (nodos.length === 0) throw new Error(`No pude leer el icono "${nombre}" (${archivo}).`);
  return nodos.join('');
}

/** Marca de 32×32: el mismo logo que la cabecera (fondo acción, contenido blanco). */
function marca(tamano) {
  const contenido = opciones.iniciales
    ? `<text x="16" y="21.2" font-family="${FUENTE}" font-size="13" font-weight="700" text-anchor="middle" fill="${PALETA.contenido}">${escapar(opciones.iniciales)}</text>`
    : `<g fill="none" stroke="${PALETA.contenido}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(4 4)">${nodosIcono(opciones.icono)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"${tamano ? ` width="${tamano}" height="${tamano}"` : ''}><rect width="32" height="32" rx="7" fill="${PALETA.accion}"/>${contenido}</svg>`;
}

/** Corta un texto en líneas de como máximo `ancho` caracteres sin partir palabras. */
function lineas(texto, ancho) {
  const resultado = [];
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const ultima = resultado.at(-1);
    if (ultima && `${ultima} ${palabra}`.length <= ancho)
      resultado[resultado.length - 1] = `${ultima} ${palabra}`;
    else resultado.push(palabra);
  }
  return resultado;
}

/** Deja como máximo `maximo` líneas; si sobra texto, termina en "…" y avisa para acortarlo. */
function recortar(texto, maximo, opcion) {
  if (texto.length <= maximo) return texto;
  console.warn(`⚠ ${opcion} no cabe en la imagen (${maximo} líneas): acórtalo; se cortó con "…".`);
  const visibles = texto.slice(0, maximo);
  visibles[maximo - 1] = `${visibles[maximo - 1]}…`;
  return visibles;
}

function imagenCompartir() {
  const titulo = recortar(lineas(opciones.nombre, 22), 2, '--nombre');
  const descripcion = recortar(lineas(opciones.descripcion, 52), 2, '--descripcion');
  let y = 300 - (titulo.length - 1) * 42;
  const partes = [];
  if (opciones.etiqueta) {
    partes.push(
      `<text x="96" y="${y - 96}" font-size="26" font-weight="700" letter-spacing="5" fill="${PALETA.acento}">${escapar(opciones.etiqueta.toUpperCase())}</text>`,
    );
  }
  for (const linea of titulo) {
    partes.push(
      `<text x="96" y="${y}" font-size="78" font-weight="700" fill="${PALETA.texto}">${escapar(linea)}</text>`,
    );
    y += 88;
  }
  y += 10;
  for (const linea of descripcion) {
    partes.push(
      `<text x="96" y="${y}" font-size="34" fill="${PALETA.secundario}">${escapar(linea)}</text>`,
    );
    y += 48;
  }
  if (opciones.detalle) {
    partes.push(
      `<text x="96" y="${y + 14}" font-size="27" fill="${PALETA.acento}">${escapar(opciones.detalle)}</text>`,
    );
  }
  const logo = Buffer.from(marca(96)).toString('base64');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${PALETA.fondo}"/>
      <stop offset="1" stop-color="${PALETA.superficie}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#fondo)"/>
  <circle cx="1080" cy="90" r="260" fill="${PALETA.accion}" opacity="0.28"/>
  <circle cx="930" cy="640" r="200" fill="${PALETA.accion}" opacity="0.16"/>
  <rect x="0" y="618" width="1200" height="12" fill="${PALETA.accion}"/>
  <image x="1008" y="468" width="96" height="96" href="data:image/svg+xml;base64,${logo}"/>
  <g font-family="${FUENTE}">${partes.join('')}</g>
</svg>`;
}

const require = createRequire(join(process.cwd(), 'package.json'));
let sharp;
try {
  sharp = require('sharp');
} catch {
  console.error('Falta sharp: npm i -D sharp');
  process.exit(1);
}

if (!existsSync(opciones.salida)) {
  console.error(`No existe la carpeta de salida: ${opciones.salida}`);
  process.exit(1);
}
writeFileSync(join(opciones.salida, 'favicon.svg'), `${marca()}\n`);
await sharp(Buffer.from(imagenCompartir()))
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(join(opciones.salida, 'og-image.jpg'));
console.log(
  `Listo: ${join(opciones.salida, 'favicon.svg')} y ${join(opciones.salida, 'og-image.jpg')}`,
);
