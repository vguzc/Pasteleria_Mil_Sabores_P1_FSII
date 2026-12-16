import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminSidebar from '../src/components/layout/AdminSidebar';
import AdminLayout from '../src/layouts/AdminLayout';
import ProductModal from '../src/components/admin/ProductModal';
import { AuthProvider } from '../src/context/AuthContext';
import { userService } from '../src/services/db';
import { validarRutChileno } from '../src/services/chileData';

describe('11. Pruebas de Roles, Validaciones de Negocio y Seguridad Frontend', () => {
  it('oculta módulos restringidos en AdminSidebar cuando el usuario tiene rol vendedor', () => {
    spyOn(userService, 'getActiveUser').and.returnValue({
      id: 'USR002',
      nombre: 'Carlos',
      apellidos: 'Vendedor',
      correo: 'vendedor@milsabores.cl',
      rol: 'vendedor'
    });

    render(
      <MemoryRouter initialEntries={['/admin/productos']}>
        <AuthProvider>
          <AdminSidebar />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Productos & Stock')).toBeDefined();
    expect(screen.getByText('Órdenes / Boletas')).toBeDefined();
    expect(screen.queryByText('Usuarios')).toBeNull();
    expect(screen.queryByText('Dashboard')).toBeNull();
    expect(screen.queryByText('Categorías')).toBeNull();
    expect(screen.queryByText('Reportes & Ventas')).toBeNull();
  });

  it('redirige al vendedor a /admin/productos si intenta acceder a /admin/usuarios', () => {
    spyOn(userService, 'getActiveUser').and.returnValue({
      id: 'USR002',
      nombre: 'Carlos',
      apellidos: 'Vendedor',
      correo: 'vendedor@milsabores.cl',
      rol: 'vendedor'
    });

    render(
      <MemoryRouter initialEntries={['/admin/usuarios']}>
        <AuthProvider>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="productos" element={<div data-testid="vendor-products-ok">Vista Productos</div>} />
              <Route path="usuarios" element={<div data-testid="admin-users-secret">Vista Usuarios</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId('vendor-products-ok')).toBeDefined();
    expect(screen.queryByTestId('admin-users-secret')).toBeNull();
  });

  it('valida código mínimo, permite precio 0 (FREE) y alerta de stock crítico en ProductModal', () => {
    const onSave = jasmine.createSpy('onSave');
    const categories = [{ id: 'cat-1', nombre: 'Tortas Cuadradas' }];

    render(
      <ProductModal
        product={null}
        categories={categories}
        onSave={onSave}
        onClose={() => {}}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/TC005/i), { target: { value: 'FREE01' } });
    fireEvent.change(screen.getByPlaceholderText(/Torta Selva Negra/i), { target: { value: 'Muestra Gratis Cumpleaños' } });
    fireEvent.change(screen.getByPlaceholderText(/0 = FREE/i), { target: { value: '0' } });
    fireEvent.change(screen.getByPlaceholderText('10'), { target: { value: '3' } });

    // Alerta de stock crítico (3 <= 6)
    expect(screen.getByText(/Alerta: el stock actual/i)).toBeDefined();

    const saveBtn = screen.getByRole('button', { name: /Guardar Producto/i });
    fireEvent.click(saveBtn);

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedPayload = onSave.calls.mostRecent().args[0];
    expect(savedPayload.id).toBe('FREE01');
    expect(savedPayload.precio).toBe(0);
    expect(savedPayload.stock).toBe(3);
  });

  it('valida RUN chileno con algoritmo Módulo 11 (con y sin puntos/guion)', () => {
    expect(validarRutChileno('11111112K')).toBe(true);
    expect(validarRutChileno('12.345.678-5')).toBe(true);
    expect(validarRutChileno('12.345.678-9')).toBe(false);
    expect(validarRutChileno('')).toBe(false);
  });
});
