import { ShoppingCart } from 'lucide-react';
import { totalUnidades } from '../lib/operaciones';
import { useCarrito } from '../model/tienda';
import estilos from './BotonCarrito.module.css';

/** Botón del encabezado: muestra cuántas unidades hay y abre el panel del carrito. */
export function BotonCarrito() {
  const items = useCarrito((estado) => estado.items);
  const abrir = useCarrito((estado) => estado.abrir);
  const total = totalUnidades(items);

  return (
    <button
      type="button"
      className={estilos.boton}
      aria-label={`Carrito, ${total} ${total === 1 ? 'artículo' : 'artículos'}`}
      onClick={abrir}
    >
      <ShoppingCart size={20} />
      {total > 0 && (
        <span className={estilos.contador} aria-hidden="true">
          {total}
        </span>
      )}
    </button>
  );
}
