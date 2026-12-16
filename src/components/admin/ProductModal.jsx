import React, { useState, useEffect } from 'react';

export default function ProductModal({ product, categories, onSave, onClose }) {
  const [formData, setFormData] = useState({
    id: '',
    nombre: '',
    categoria: '',
    precio: '',
    precioAnterior: '',
    stock: '',
    stockCritico: '6',
    descripcion: '',
    imagen: '',
    destacado: false,
    enOferta: false
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setFormData({
        id: product.id || '',
        nombre: product.nombre || '',
        categoria: product.categoria || (categories[0]?.nombre || ''),
        precio: product.precio !== undefined ? product.precio : '',
        precioAnterior: product.precioAnterior || '',
        stock: product.stock !== undefined ? product.stock : '',
        stockCritico: product.stockCritico !== undefined && product.stockCritico !== null ? String(product.stockCritico) : '6',
        descripcion: product.descripcion || '',
        imagen: product.imagen || '',
        destacado: Boolean(product.destacado),
        enOferta: Boolean(product.enOferta)
      });
    } else {
      setFormData({
        id: '',
        nombre: '',
        categoria: categories[0]?.nombre || 'Tortas Cuadradas',
        precio: '',
        precioAnterior: '',
        stock: '10',
        stockCritico: '6',
        descripcion: '',
        imagen: 'img/torta-mil-sabores.png',
        destacado: false,
        enOferta: false
      });
    }
  }, [product, categories]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const stockActual = formData.stock !== '' ? Number(formData.stock) : null;
  const umbralCritico = formData.stockCritico !== '' ? Number(formData.stockCritico) : null;
  const alertaStockCritico = stockActual !== null && umbralCritico !== null && !Number.isNaN(stockActual) && !Number.isNaN(umbralCritico) && stockActual <= umbralCritico;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const codigo = formData.id.trim();
    if (!codigo || codigo.length < 3) {
      setError('El código del producto es obligatorio y debe tener al menos 3 caracteres.');
      return;
    }

    const nombre = formData.nombre.trim();
    if (!nombre || nombre.length > 100) {
      setError('El nombre del producto es obligatorio (máximo 100 caracteres).');
      return;
    }

    if (formData.descripcion && formData.descripcion.length > 500) {
      setError('La descripción no puede superar los 500 caracteres.');
      return;
    }

    if (formData.precio === '' || Number.isNaN(Number(formData.precio)) || Number(formData.precio) < 0) {
      setError('El precio es obligatorio y debe ser mayor o igual a 0 (0 = FREE).');
      return;
    }

    const stockNum = Number(formData.stock);
    if (formData.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      setError('El stock es obligatorio y debe ser un número entero mayor o igual a 0.');
      return;
    }

    let stockCriticoNum = null;
    if (formData.stockCritico !== '') {
      const parsedCritico = Number(formData.stockCritico);
      if (!Number.isInteger(parsedCritico) || parsedCritico < 0) {
        setError('El stock crítico debe ser un número entero mayor o igual a 0.');
        return;
      }
      stockCriticoNum = parsedCritico;
    }

    if (!formData.categoria) {
      setError('Debes seleccionar una categoría.');
      return;
    }

    onSave({
      ...formData,
      id: codigo,
      nombre,
      descripcion: formData.descripcion.trim(),
      precio: Number(formData.precio),
      precioAnterior: formData.precioAnterior ? Number(formData.precioAnterior) : null,
      stock: stockNum,
      stockCritico: stockCriticoNum
    });
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(32, 22, 16, 0.65)', backdropFilter: 'blur(4px)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '8px', overflow: 'hidden' }}>
          <form onSubmit={handleSubmit}>
            <div className="modal-header text-white" style={{ backgroundColor: '#201610', borderBottom: '1px solid var(--color-borde)' }}>
              <h5 className="modal-title" style={{ fontFamily: 'var(--fuente-titulos)' }}>
                <i className={`bi ${product ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`} style={{ color: 'var(--color-caramelo)' }}></i>
                {product ? 'Editar Receta / Producto' : 'Nueva Receta / Producto'}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Cerrar"></button>
            </div>
            <div className="modal-body p-4" style={{ backgroundColor: '#FAF7F2' }}>
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              {alertaStockCritico && (
                <div className="alert alert-warning py-2 small d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>Alerta: el stock actual ({stockActual}) es igual o inferior al stock crítico ({umbralCritico}).</span>
                </div>
              )}

              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Código / ID *</label>
                  <input
                    type="text"
                    name="id"
                    className="form-control"
                    placeholder="Ej: TC005 (mín. 3 car.)"
                    minLength={3}
                    value={formData.id}
                    onChange={handleChange}
                    disabled={!!product}
                    required
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-8">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Nombre del Producto *</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control"
                    placeholder="Ej: Torta Selva Negra Tradicional"
                    maxLength={100}
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Categoría *</label>
                  <select
                    name="categoria"
                    className="form-select"
                    value={formData.categoria}
                    onChange={handleChange}
                    required
                    style={{ borderColor: 'var(--color-borde)' }}
                  >
                    {categories.map((cat, i) => (
                      <option key={i} value={cat.nombre}>{cat.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Precio ($ CLP) *</label>
                  <input
                    type="number"
                    name="precio"
                    className="form-control"
                    placeholder="0 = FREE"
                    min="0"
                    step="any"
                    value={formData.precio}
                    onChange={handleChange}
                    required
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    className="form-control"
                    placeholder="10"
                    min="0"
                    step="1"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Stock Crítico</label>
                  <input
                    type="number"
                    name="stockCritico"
                    className="form-control"
                    placeholder="6"
                    min="0"
                    step="1"
                    value={formData.stockCritico}
                    onChange={handleChange}
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Precio Anterior (Opcional tachado)</label>
                  <input
                    type="number"
                    name="precioAnterior"
                    className="form-control"
                    placeholder="Ej: 29990"
                    min="0"
                    step="any"
                    value={formData.precioAnterior}
                    onChange={handleChange}
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>Ruta / URL de Imagen (Opcional)</label>
                  <input
                    type="text"
                    name="imagen"
                    className="form-control"
                    placeholder="img/torta-mil-sabores.png"
                    value={formData.imagen}
                    onChange={handleChange}
                    style={{ borderColor: 'var(--color-borde)' }}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold" style={{ color: 'var(--color-espresso)' }}>
                    Descripción del Producto (Opcional, máx. 500)
                  </label>
                  <textarea
                    name="descripcion"
                    className="form-control"
                    rows="3"
                    maxLength={500}
                    placeholder="Detalles sobre ingredientes, textura y presentación..."
                    value={formData.descripcion}
                    onChange={handleChange}
                    style={{ borderColor: 'var(--color-borde)' }}
                  ></textarea>
                  <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {(formData.descripcion || '').length}/500 caracteres
                  </small>
                </div>

                <div className="col-12 d-flex gap-4">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="checkDestacado"
                      name="destacado"
                      checked={formData.destacado}
                      onChange={handleChange}
                    />
                    <label className="form-check-label small fw-semibold" htmlFor="checkDestacado">Destacar en Inicio</label>
                  </div>

                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="checkOferta"
                      name="enOferta"
                      checked={formData.enOferta}
                      onChange={handleChange}
                    />
                    <label className="form-check-label small fw-semibold" htmlFor="checkOferta">Mostrar en Sección Ofertas</label>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--color-borde)' }}>
              <button type="button" className="boton boton-secundario btn-baker" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="boton boton-primario btn-baker">
                <i className="bi bi-save me-1"></i>Guardar Producto
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
