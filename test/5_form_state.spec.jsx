import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../src/pages/Login';

describe('5. Pruebas de Estado (state): Gestión de Estado en Formulario Real (Login)', () => {
  it('actualiza correctamente el estado de correo y contraseña cuando el usuario escribe o usa acceso rápido', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText('ejemplo@correo.cl');
    const passInput = screen.getByPlaceholderText('••••••••');

    fireEvent.change(emailInput, { target: { value: 'admin@duoc.cl' } });
    fireEvent.change(passInput, { target: { value: 'admin123' } });

    expect(emailInput.value).toBe('admin@duoc.cl');
    expect(passInput.value).toBe('admin123');

    // Probar botón de acceso rápido demo para cliente
    const demoBtn = screen.getByText(/prueba1@gmail.com/i).closest('button');
    fireEvent.click(demoBtn);

    expect(emailInput.value).toBe('prueba1@gmail.com');
    expect(passInput.value).toBe('clave123');
  });
});
