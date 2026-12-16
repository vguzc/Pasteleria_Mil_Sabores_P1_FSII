import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Categories from '../src/pages/Categories';
import { categoryService, productService } from '../src/services/db';

describe('1. Pruebas de Renderizado: Renderizado Correcto de Listas (Categories)', () => {
  it('renderiza todas las categorías y productos reales proporcionados por los servicios', () => {
    const mockCategories = [
      { id: 'cat-1', nombre: 'Tortas Cuadradas', descripcion: 'Clásicas familiares', imagen: 'img/torta-mil-sabores.png' },
      { id: 'cat-2', nombre: 'Postres Individuales', descripcion: 'Porciones del día', imagen: 'img/pie-de-limon.png' }
    ];
    const mockProducts = [
      { id: 'TC001', nombre: 'Torta Tres Leches Cuadrada', categoria: 'Tortas Cuadradas', precio: 24990, stock: 10 },
      { id: 'TC002', nombre: 'Torta Cuadrada Mil Sabores', categoria: 'Tortas Cuadradas', precio: 28990, stock: 8 }
    ];

    spyOn(categoryService, 'getAll').and.returnValue(mockCategories);
    spyOn(productService, 'getByCategory').and.returnValue(mockProducts);

    render(
      <MemoryRouter>
        <Categories />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Tortas Cuadradas').length).toBeGreaterThan(0);
    expect(screen.getByText('Postres Individuales')).toBeDefined();
    expect(screen.getByText('Torta Tres Leches Cuadrada')).toBeDefined();
    expect(screen.getByText('Torta Cuadrada Mil Sabores')).toBeDefined();
  });
});
