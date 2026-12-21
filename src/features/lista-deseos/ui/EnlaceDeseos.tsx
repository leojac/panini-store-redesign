import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDeseos } from '../model/tienda';
import estilos from './EnlaceDeseos.module.css';

/** Enlace del encabezado a la página de deseos, con el número de productos guardados. */
export function EnlaceDeseos() {
  const total = useDeseos((estado) => estado.ids.length);

  return (
    <Link
      to="/deseos"
      className={estilos.enlace}
      aria-label={`Lista de deseos, ${total} ${total === 1 ? 'producto' : 'productos'}`}
    >
      <Heart size={20} />
      {total > 0 && (
        <span className={estilos.contador} aria-hidden="true">
          {total}
        </span>
      )}
    </Link>
  );
}
