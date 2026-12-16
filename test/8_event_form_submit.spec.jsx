import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Contact from '../src/pages/Contact';

describe('8. Pruebas de Eventos: Envío y Validación del Formulario Real de Contacto', () => {
  it('valida los campos y muestra confirmación exitosa al enviar el formulario de contacto', () => {
    render(<Contact />);

    const nombreInput = screen.getByPlaceholderText('¿Cómo te llamas?');
    const correoInput = screen.getByPlaceholderText('tu@correo.cl');
    const telefonoInput = screen.getByPlaceholderText('+56 9 8765 4321');
    const mensajeInput = screen.getByPlaceholderText('Cuéntanos qué necesitas...');

    fireEvent.change(nombreInput, { target: { value: 'Vicente Guzmán' } });
    fireEvent.change(correoInput, { target: { value: 'vicente@duoc.cl' } });
    fireEvent.change(telefonoInput, { target: { value: '+56 9 8765 4321' } });
    fireEvent.change(mensajeInput, { target: { value: 'Consulta por torta de 20 personas para el sábado.' } });

    const submitButton = screen.getByRole('button', { name: /Enviar mensaje/i });
    fireEvent.click(submitButton);

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Tu mensaje ha sido enviado con éxito');
    expect(nombreInput.value).toBe('');
  });
});
