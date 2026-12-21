// Aplica el tema guardado antes del primer pintado, para evitar el destello del tema incorrecto.
// Es un archivo propio (no inline) para poder usar una CSP sin 'unsafe-inline' ni hashes.
// Sin elección guardada (primera visita) no se pone atributo: manda el sistema (tema.css).
try {
  const tema = localStorage.getItem('panini-tema');
  if (tema === 'claro') document.documentElement.dataset.theme = 'light';
  if (tema === 'oscuro') document.documentElement.dataset.theme = 'dark';
} catch {
  // Sin acceso al almacenamiento: se sigue el tema del sistema.
}
