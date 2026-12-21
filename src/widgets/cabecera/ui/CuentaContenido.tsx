import { Check, LockKeyhole, Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { env } from '@shared/config/env';
import { type SeccionCuenta } from '../model/cuenta';
import estilos from './CuentaContenido.module.css';

function GestionUsuario() {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cambiarContrasena = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setMensaje('');
    if (nueva.length < 8) {
      setMensaje('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (nueva !== confirmacion) {
      setMensaje('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setActual('');
    setNueva('');
    setConfirmacion('');
    setMensaje('Cambio simulado. Esta maqueta no guarda ni envía contraseñas.');
  };

  return (
    <div className={estilos.seccion}>
      <section className={estilos.tarjeta} aria-labelledby="cambiar-contrasena">
        <div className={estilos.tituloTarjeta}>
          <LockKeyhole size={19} aria-hidden="true" />
          <h3 id="cambiar-contrasena">Cambiar contraseña</h3>
        </div>
        <form className={estilos.formulario} onSubmit={cambiarContrasena}>
          <label>
            Contraseña actual
            <input
              type="password"
              autoComplete="current-password"
              value={actual}
              onChange={(evento) => setActual(evento.target.value)}
            />
          </label>
          <label>
            Nueva contraseña
            <input
              type="password"
              autoComplete="new-password"
              value={nueva}
              onChange={(evento) => setNueva(evento.target.value)}
            />
          </label>
          <label>
            Confirmar contraseña
            <input
              type="password"
              autoComplete="new-password"
              value={confirmacion}
              onChange={(evento) => setConfirmacion(evento.target.value)}
            />
          </label>
          {mensaje && (
            <p className={estilos.mensaje} role="status">
              {mensaje}
            </p>
          )}
          <button className={estilos.accion} type="submit">
            Actualizar contraseña
          </button>
        </form>
      </section>
    </div>
  );
}

function LibretaDirecciones() {
  const [direccion, setDireccion] = useState('');
  const [direcciones, setDirecciones] = useState<string[]>([]);

  const agregar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const valor = direccion.trim();
    if (!valor) return;
    setDirecciones((actuales) => [...actuales, valor]);
    setDireccion('');
  };

  return (
    <div className={estilos.seccion}>
      <p className={estilos.descripcion}>Administra las direcciones de entrega de tu cuenta.</p>
      {direcciones.length === 0 ? (
        <p className={estilos.vacio}>Todavía no guardas ninguna dirección.</p>
      ) : (
        <ul className={estilos.lista}>
          {direcciones.map((item, indice) => (
            <li key={`${item}-${indice}`}>{item}</li>
          ))}
        </ul>
      )}
      <form className={estilos.formulario} onSubmit={agregar}>
        <label>
          Agregar dirección
          <input
            autoComplete="street-address"
            value={direccion}
            onChange={(evento) => setDireccion(evento.target.value)}
            placeholder="Calle, número, colonia y ciudad"
          />
        </label>
        <button className={estilos.accion} type="submit">
          <Plus size={17} aria-hidden="true" /> Agregar dirección
        </button>
      </form>
      <p className={estilos.nota}>
        Las direcciones solo se conservan mientras esta vista está abierta.
      </p>
    </div>
  );
}

function Pedidos() {
  return (
    <div className={estilos.vacioGrande}>
      <p className={estilos.cifra}>0</p>
      <h3>Aún no tienes pedidos</h3>
      <p>Cuando hagas una compra, aquí podrás revisar su estado y los detalles.</p>
      <Link className={estilos.enlace} to="/mangas">
        Explorar catálogo
      </Link>
    </div>
  );
}

function CreditoTienda() {
  return (
    <div className={estilos.seccion}>
      <section className={estilos.saldo}>
        <span>Su saldo</span>
        <strong>$0.00</strong>
        <small>Crédito disponible en tienda</small>
      </section>
      <section className={estilos.tarjeta}>
        <h3>Canjear tarjeta de regalo</h3>
        <p>¿Tienes una tarjeta de regalo? Puedes canjearla en el sitio de Panini.</p>
        <a
          className={estilos.enlace}
          href="https://tiendapanini.com.mx/giftcard/customer/"
          target="_blank"
          rel="noopener"
        >
          Canjear tarjeta de regalo
        </a>
      </section>
    </div>
  );
}

function PuntosRecompensa() {
  const [saldo, setSaldo] = useState(() => localStorage.getItem('panini-puntos-saldo') === 'true');
  const [vencimiento, setVencimiento] = useState(
    () => localStorage.getItem('panini-puntos-vencimiento') === 'true',
  );
  const [guardado, setGuardado] = useState(false);

  return (
    <div className={estilos.seccion}>
      <section className={estilos.saldo}>
        <span>Información de balance de puntos de recompensa</span>
        <strong>0 puntos</strong>
        <small>Tipos de cambio actuales: Ninguno</small>
      </section>
      <p className={estilos.nota}>
        Saldo mínimo para canjear: 10 puntos. Necesitas más puntos para canjear.
      </p>
      <section className={estilos.tarjeta}>
        <h3>Historial de saldo</h3>
        <p>No hay historial de saldo.</p>
      </section>
      <section className={estilos.tarjeta}>
        <h3>Notificaciones por correo</h3>
        <label className={estilos.casilla}>
          <input
            type="checkbox"
            checked={saldo}
            onChange={(evento) => setSaldo(evento.target.checked)}
          />
          Suscribirse para recibir actualizaciones del saldo
        </label>
        <label className={estilos.casilla}>
          <input
            type="checkbox"
            checked={vencimiento}
            onChange={(evento) => setVencimiento(evento.target.checked)}
          />
          Recibir avisos de vencimiento de puntos
        </label>
        <button
          className={estilos.accion}
          type="button"
          onClick={() => {
            localStorage.setItem('panini-puntos-saldo', String(saldo));
            localStorage.setItem('panini-puntos-vencimiento', String(vencimiento));
            setGuardado(true);
          }}
        >
          <Check size={17} aria-hidden="true" /> Guardar configuración
        </button>
        {guardado && (
          <p className={estilos.mensaje} role="status">
            Preferencias guardadas para esta sesión de demostración.
          </p>
        )}
      </section>
    </div>
  );
}

export function CuentaContenido({ seccion }: { seccion: SeccionCuenta }) {
  return (
    <div className={estilos.contenido}>
      <div className={estilos.encabezado}>
        <span className={estilos.avatar} aria-hidden="true">
          U
        </span>
        <div>
          <strong>Usuario de ejemplo</strong>
          <span>usuario@panini.demo</span>
        </div>
      </div>
      {seccion === 'gestionar' && <GestionUsuario />}
      {seccion === 'direcciones' && <LibretaDirecciones />}
      {seccion === 'pedidos' && <Pedidos />}
      {seccion === 'credito' && <CreditoTienda />}
      {seccion === 'puntos' && <PuntosRecompensa />}
      <p className={estilos.pie}>{env.appName} · Experiencia de demostración</p>
    </div>
  );
}
