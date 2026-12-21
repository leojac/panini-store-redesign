import { Bell, Menu } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BuscadorCatalogo } from '@features/catalogo';
import { BotonCarrito, PanelCarrito } from '@features/carrito';
import { EnlaceDeseos } from '@features/lista-deseos';
import { env } from '@shared/config/env';
import { MenuTema, Panel } from '@shared/ui';
import { TITULOS_CUENTA, type SeccionCuenta } from '../model/cuenta';
import { MenuLateral } from './MenuLateral';
import { CuentaContenido } from './CuentaContenido';
import { MenuCuenta } from './MenuCuenta';
import estilos from './Cabecera.module.css';

type PanelInformativo = 'notificaciones' | 'sesionCerrada' | null;

const TEXTOS_INFO = {
  notificaciones: {
    titulo: 'Notificaciones',
    mensaje: 'No tienes notificaciones nuevas.',
  },
  sesionCerrada: {
    titulo: 'Sesión de demostración',
    mensaje: 'La sesión simbólica se cerró. No hay una cuenta real conectada.',
  },
} as const;

export function Cabecera() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [info, setInfo] = useState<PanelInformativo>(null);
  const [seccionCuenta, setSeccionCuenta] = useState<SeccionCuenta | null>(null);

  return (
    <header className={estilos.cabecera}>
      <div className={`contenedor ${estilos.principal}`}>
        <button
          type="button"
          className={`${estilos.icono} ${estilos.menu}`}
          aria-label="Abrir menú"
          onClick={() => setMenuAbierto(true)}
        >
          <Menu size={20} />
        </button>

        <Link to="/" className={estilos.marca} aria-label={`${env.appName}, ir al inicio`}>
          <img
            className={estilos.logo}
            src={`${import.meta.env.BASE_URL}panini-logo.png`}
            alt="Panini"
          />
        </Link>

        <BuscadorCatalogo />

        <div className={estilos.acciones}>
          <EnlaceDeseos />
          <button
            type="button"
            className={`${estilos.icono} ${estilos.secundario}`}
            aria-label="Notificaciones"
            onClick={() => setInfo('notificaciones')}
          >
            <Bell size={20} />
          </button>
          <BotonCarrito />
          <MenuTema />
          <MenuCuenta onAbrir={setSeccionCuenta} onCerrarSesion={() => setInfo('sesionCerrada')} />
        </div>
      </div>

      <MenuLateral abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />
      <PanelCarrito />
      <Panel
        abierto={info !== null}
        onCerrar={() => setInfo(null)}
        titulo={info ? TEXTOS_INFO[info].titulo : ''}
        lado="centro"
      >
        <p>{info ? TEXTOS_INFO[info].mensaje : ''}</p>
      </Panel>
      <Panel
        abierto={seccionCuenta !== null}
        onCerrar={() => setSeccionCuenta(null)}
        titulo={seccionCuenta ? TITULOS_CUENTA[seccionCuenta] : 'Mi cuenta'}
        lado="centro"
      >
        {seccionCuenta && <CuentaContenido key={seccionCuenta} seccion={seccionCuenta} />}
      </Panel>
    </header>
  );
}
