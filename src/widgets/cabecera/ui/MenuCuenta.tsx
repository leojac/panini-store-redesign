import {
  Award,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Heart,
  LogOut,
  MapPin,
  Settings2,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDeseos } from '@features/lista-deseos';
import { env } from '@shared/config/env';
import { type SeccionCuenta } from '../model/cuenta';
import estilos from './MenuCuenta.module.css';

interface MenuCuentaProps {
  onAbrir: (seccion: SeccionCuenta) => void;
  onCerrarSesion: () => void;
}

const ACCESOS: {
  seccion: SeccionCuenta;
  etiqueta: string;
  Icono: LucideIcon;
}[] = [
  { seccion: 'gestionar', etiqueta: 'Gestionar usuario', Icono: Settings2 },
  { seccion: 'direcciones', etiqueta: 'Libreta de direcciones', Icono: MapPin },
  { seccion: 'pedidos', etiqueta: 'Pedidos', Icono: ClipboardList },
  { seccion: 'credito', etiqueta: 'Crédito en tienda', Icono: WalletCards },
  { seccion: 'puntos', etiqueta: 'Puntos de recompensa', Icono: Award },
];

export function MenuCuenta({ onAbrir, onCerrarSesion }: MenuCuentaProps) {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const totalDeseos = useDeseos((estado) => estado.ids.length);

  useEffect(() => {
    if (!abierto) return;

    const cerrarFuera = (evento: PointerEvent) => {
      if (!(evento.target instanceof Node) || !contenedor.current?.contains(evento.target)) {
        setAbierto(false);
      }
    };
    const cerrarEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setAbierto(false);
    };

    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, [abierto]);

  const abrirSeccion = (seccion: SeccionCuenta) => {
    setAbierto(false);
    onAbrir(seccion);
  };

  return (
    <div className={estilos.contenedor} ref={contenedor}>
      <button
        type="button"
        className={estilos.boton}
        aria-label="Abrir menú de usuario"
        aria-haspopup="true"
        aria-expanded={abierto}
        onClick={() => setAbierto((valor) => !valor)}
      >
        <CircleUserRound size={22} aria-hidden="true" />
        <span className={estilos.etiqueta}>Usuario</span>
      </button>

      {abierto && (
        <div className={estilos.menu} id="menu-cuenta" role="region" aria-label="Cuenta de usuario">
          <div className={estilos.perfil}>
            <span className={estilos.avatar} aria-hidden="true">
              <CircleUserRound size={28} />
            </span>
            <span className={estilos.identidad}>
              <strong>Usuario de ejemplo</strong>
              <span>usuario@panini.demo</span>
            </span>
          </div>

          <div className={estilos.resumen}>
            <span>
              Recompensas <strong>0 puntos</strong>
            </span>
            <span>
              Monedero <strong>$0.00</strong>
            </span>
            <span>
              Crédito en tienda <strong>$0.00</strong>
            </span>
          </div>

          <div className={estilos.accesos}>
            {ACCESOS.map(({ seccion, etiqueta, Icono }) => (
              <button type="button" key={seccion} onClick={() => abrirSeccion(seccion)}>
                <Icono size={17} aria-hidden="true" />
                <span>{etiqueta}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ))}
            <Link to="/deseos" onClick={() => setAbierto(false)}>
              <Heart size={17} aria-hidden="true" />
              <span>Lista de deseos</span>
              <small>{totalDeseos}</small>
            </Link>
          </div>

          <button
            type="button"
            className={estilos.cerrarSesion}
            onClick={() => {
              setAbierto(false);
              onCerrarSesion();
            }}
          >
            <LogOut size={17} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
          <span className={estilos.marca}>{env.appName}</span>
        </div>
      )}
    </div>
  );
}
