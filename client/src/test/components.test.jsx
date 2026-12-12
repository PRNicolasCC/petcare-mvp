import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Chip from '../components/Chip.jsx';
import ProviderCard from '../components/ProviderCard.jsx';
import Boton from '../components/Boton.jsx';

const provider = {
  id: 1,
  name: 'Veterinaria Huellitas',
  category: 'veterinaria',
  description: 'Atención veterinaria integral con enfoque preventivo.',
  zone: 'Chapinero',
  rating: 4.8,
  reviewsCount: 124,
  minPrice: 45000,
  nextSlot: { date: '2026-12-15', startTime: '09:00' },
  services: [
    { id: 1, name: 'Consulta general' },
    { id: 2, name: 'Vacunación' },
  ],
};

describe('Componentes de interfaz', () => {
  it('muestra la etiqueta del estado de una reserva', () => {
    render(<Chip status="pending" />);
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
  });

  it('presenta la información clave del proveedor', () => {
    render(
      <MemoryRouter>
        <ProviderCard provider={provider} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Veterinaria Huellitas')).toBeInTheDocument();
    expect(screen.getByText('Veterinaria')).toBeInTheDocument();
    expect(screen.getByText('Chapinero')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/proveedor/1');
  });

  it('deshabilita el botón mientras está cargando', () => {
    render(<Boton loading>Guardar</Boton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
