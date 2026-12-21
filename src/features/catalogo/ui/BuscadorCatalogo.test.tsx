import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { BuscadorCatalogo } from './BuscadorCatalogo';

function renderizar() {
  return render(
    <MemoryRouter>
      <BuscadorCatalogo />
    </MemoryRouter>,
  );
}

describe('BuscadorCatalogo en móvil', () => {
  it('la lupa abre el buscador y enfoca el campo', async () => {
    const usuario = userEvent.setup();
    renderizar();
    const lupa = screen.getByRole('button', { name: 'Abrir búsqueda' });
    expect(lupa).toHaveAttribute('aria-expanded', 'false');

    await usuario.click(lupa);

    expect(screen.getByRole('search')).toHaveAttribute('data-abierto', 'true');
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('Escape y el botón de cerrar lo pliegan y devuelven el foco a la lupa', async () => {
    const usuario = userEvent.setup();
    renderizar();
    const lupa = screen.getByRole('button', { name: 'Abrir búsqueda' });

    await usuario.click(lupa);
    await usuario.keyboard('{Escape}');
    expect(screen.getByRole('search')).not.toHaveAttribute('data-abierto');
    expect(lupa).toHaveFocus();

    await usuario.click(lupa);
    await usuario.click(screen.getByRole('button', { name: 'Cerrar búsqueda' }));
    expect(screen.getByRole('search')).not.toHaveAttribute('data-abierto');
    expect(lupa).toHaveFocus();
  });
});
