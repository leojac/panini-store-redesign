import { Search, X } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PARAMETROS_INICIALES, escribirParametros, leerParametros } from '../lib/parametros';
import estilos from './BuscadorCatalogo.module.css';

/**
 * Buscador del encabezado: lleva al catálogo con `?q=`, reiniciando los demás filtros.
 * En móvil se pliega a un botón de lupa y al abrirse ocupa toda la fila de la cabecera.
 */
export function BuscadorCatalogo() {
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const botonAbrir = useRef<HTMLButtonElement>(null);
  // La lupa está oculta mientras el buscador está abierto: el foco vuelve a ella después de cerrar.
  const devolverFoco = useRef(false);
  const navegar = useNavigate();
  const [search] = useSearchParams();
  const [texto, setTexto] = useState(leerParametros(search).q);

  useEffect(() => {
    if (abierto) entrada.current?.focus();
    else if (devolverFoco.current) {
      devolverFoco.current = false;
      botonAbrir.current?.focus();
    }
  }, [abierto]);

  const cerrar = (conFoco: boolean) => {
    devolverFoco.current = conFoco;
    setAbierto(false);
  };

  // Abierto en móvil: Escape lo cierra y devuelve el foco a la lupa; salir con Tab también lo cierra.
  useEffect(() => {
    const form = formulario.current;
    if (!abierto || !form) return;
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      devolverFoco.current = true;
      setAbierto(false);
    };
    const alSalir = (evento: FocusEvent) => {
      if (evento.relatedTarget instanceof Node && !form.contains(evento.relatedTarget)) {
        setAbierto(false);
      }
    };
    form.addEventListener('keydown', alTeclear);
    form.addEventListener('focusout', alSalir);
    return () => {
      form.removeEventListener('keydown', alTeclear);
      form.removeEventListener('focusout', alSalir);
    };
  }, [abierto]);

  const buscar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const params = escribirParametros({ ...PARAMETROS_INICIALES, q: texto });
    navegar({ pathname: '/mangas', search: params.toString() });
    setAbierto(false);
  };

  return (
    <form
      ref={formulario}
      className={estilos.buscador}
      role="search"
      data-abierto={abierto || undefined}
      onSubmit={buscar}
    >
      <button
        ref={botonAbrir}
        type="button"
        className={estilos.abrir}
        aria-label="Abrir búsqueda"
        aria-expanded={abierto}
        onClick={() => setAbierto(true)}
      >
        <Search size={20} aria-hidden="true" />
      </button>
      <label htmlFor={id} className="visuallyHidden">
        Buscar manga, series o autores
      </label>
      <input
        ref={entrada}
        id={id}
        type="search"
        placeholder="Buscar manga, series o autores"
        autoComplete="off"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
      <button type="submit" className={estilos.enviar} aria-label="Buscar">
        <Search size={20} />
      </button>
      <button
        type="button"
        className={estilos.cerrar}
        aria-label="Cerrar búsqueda"
        onClick={() => cerrar(true)}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </form>
  );
}
