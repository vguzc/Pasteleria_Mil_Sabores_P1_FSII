import React, { useState, useEffect } from 'react';
import { productService, categoryService } from '../../services/db';
import { productosApi, categoriasApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ProductModal from '../../components/admin/ProductModal';

export default function AdminProducts() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterView, setFilterView] = useState('todos'); // 'todos' | 'criticos' | 'ofertas'
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setProducts(productService.getAll());
    setCategories(categoryService.getAll());
    try {
      const [remoteProds, remoteCats] = await Promise.all([
        productosApi.getAll(),
        categoriasApi.getAll()
      ]);
      if (Array.isArray(remoteProds)) setProducts(remoteProds);
      if (Array.isArray(remoteCats)) setCategories(remoteCats);
    } catch {
      // Modo local de respaldo
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenNew = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setModalOpen(true);
  };

  const handleDelete = async (id, nombre) => {
    if (!isAdmin) return;

    if (window.confirm(`¿Estás seguro de que deseas eliminar "${nombre}"?`)) {
      try {
        await productosApi.delete(id);
      } catch (err) {
        if (!err.isNetworkError) {
          showFeedback(err.message || 'No se pudo eliminar el producto.');
          return;
        }
        productService.delete(id);
      }
      await loadData();
      showFeedback(`Producto "${nombre}" eliminado correctamente.`);
    }
  };

  const handleSaveProduct = async (prodData) => {
    if (!isAdmin) return;

    try {
      if (editingProduct) {
        await productosApi.update(editingProduct.id, prodData);
        showFeedback(`Producto "${prodData.nombre}" actualizado en el servidor.`);
      } else {
        await productosApi.create(prodData);
        showFeedback(`Producto "${prodData.nombre}" creado exitosamente en el servidor.`);
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showFeedback(err.message || 'Error al guardar el producto.');
        return;
      }
      if (editingProduct) {
        productService.update(editingProduct.id, prodData);
        showFeedback(`Producto "${prodData.nombre}" actualizado.`);
      } else {
        productService.create(prodData);
        showFeedback(`Producto "${prodData.nombre}" creado exitosamente.`);
      }
    }
    setModalOpen(false);
    await loadData();
  };

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const isProductCritical = (p) => {
    const threshold = p.stockCritico !== undefined && p.stockCritico !== null && p.stockCritico !== ''
      ? Number(p.stockCritico)
      : 6;
    return Number(p.stock) <= threshold;
  };

  // Filtrado
  const displayedProducts = products.filter((p) => {
    if (filterView === 'criticos' && !isProductCritical(p)) return false;
    if (filterView === 'ofertas' && !p.enOferta) return false;

    const q = searchTerm.toLowerCase();
    return (
      p.nombre.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.categoria.toLowerCase().includes(q)
    );
  });

  const criticalCount = products.filter(isProductCritical).length;
  const formatPrice = (val) => {
    if (Number(val) === 0) return 'FREE';
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div>
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <span className="seccion-baker-eyebrow" style={{ textAlign: 'left', marginBottom: '0.2rem' }}>
            Inventario Pastelero
          </span>
          <h1 className="seccion-baker-titulo" style={{ fontSize: '2rem', textAlign: 'left', margin: 0 }}>
            {isAdmin ? 'Mantenedor de Productos' : 'Listado de Productos'}
          </h1>
          <p className="text-muted small mb-0 mt-1">
            {isAdmin
              ? 'Gestión de recetas, stock crítico y precios con persistencia local'
              : 'Consulta de catálogo, precios y disponibilidad en inventario (solo lectura)'}
          </p>
        </div>
        {isAdmin && (
          <div>
            <button
              className="boton boton-primario btn-baker"
              onClick={handleOpenNew}
              style={{ fontSize: '0.85rem' }}
            >
              <i className="bi bi-plus-circle me-2"></i>Nuevo Producto
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className="alert alert-dismissible py-2 mb-3 small d-flex align-items-center"
          style={{ backgroundColor: '#FAF4EC', border: '1px solid var(--color-caramelo)', color: 'var(--color-espresso)' }}
        >
          <i className="bi bi-check-circle me-2" style={{ color: 'var(--color-caramelo)' }}></i>
          <span>{feedback}</span>
        </div>
      )}

      {/* Barra de filtros y pestañas */}
      <div className="card border-0 mb-4 p-3 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--color-borde)', borderRadius: '8px' }}>
        <div className="row g-3 align-items-center">
          <div className="col-md-6 col-lg-5">
            <div className="btn-group w-100" role="group">
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  backgroundColor: filterView === 'todos' ? 'var(--color-espresso)' : 'transparent',
                  color: filterView === 'todos' ? '#FFFFFF' : 'var(--color-espresso)',
                  border: '1px solid var(--color-espresso)',
                  fontWeight: 600
                }}
                onClick={() => setFilterView('todos')}
              >
                Todos ({products.length})
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  backgroundColor: filterView === 'criticos' ? '#B54234' : 'transparent',
                  color: filterView === 'criticos' ? '#FFFFFF' : '#B54234',
                  border: '1px solid #B54234',
                  fontWeight: 600
                }}
                onClick={() => setFilterView('criticos')}
              >
                Stock Crítico ({criticalCount})
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  backgroundColor: filterView === 'ofertas' ? 'var(--color-caramelo)' : 'transparent',
                  color: filterView === 'ofertas' ? '#FFFFFF' : 'var(--color-caramelo)',
                  border: '1px solid var(--color-caramelo)',
                  fontWeight: 600
                }}
                onClick={() => setFilterView('ofertas')}
              >
                Ofertas
              </button>
            </div>
          </div>

          <div className="col-md-6 col-lg-5 ms-auto">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white" style={{ borderColor: 'var(--color-borde)' }}><i className="bi bi-search text-muted"></i></span>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar por código, nombre o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ borderColor: 'var(--color-borde)' }}
              />
              {searchTerm && (
                <button className="btn btn-outline-secondary" onClick={() => setSearchTerm('')}>
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Productos (CRUD) */}
      <div className="card shadow-sm border-0" style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--color-borde)', borderRadius: '8px' }}>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead style={{ backgroundColor: '#F5EFEB', borderBottom: '1px solid var(--color-borde)' }}>
                <tr>
                  <th style={{ width: '60px', color: 'var(--color-espresso)' }}>Imagen</th>
                  <th style={{ width: '90px', color: 'var(--color-espresso)' }}>Código</th>
                  <th style={{ color: 'var(--color-espresso)' }}>Nombre del Producto</th>
                  <th style={{ color: 'var(--color-espresso)' }}>Categoría</th>
                  <th className="text-end" style={{ width: '100px', color: 'var(--color-espresso)' }}>Precio</th>
                  <th className="text-center" style={{ width: '90px', color: 'var(--color-espresso)' }}>Stock</th>
                  <th className="text-center" style={{ width: '90px', color: 'var(--color-espresso)' }}>Estado</th>
                  {isAdmin && <th className="text-center" style={{ width: '130px', color: 'var(--color-espresso)' }}>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {displayedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="text-center py-4 text-muted">
                      No se encontraron productos que coincidan con los criterios.
                    </td>
                  </tr>
                ) : (
                  displayedProducts.map((p) => {
                    const isCritical = isProductCritical(p);
                    return (
                      <tr key={p.id}>
                        <td>
                          <img
                            src={p.imagen || 'img/torta-mil-sabores.png'}
                            alt={p.nombre}
                            width="44"
                            height="44"
                            className="rounded object-fit-contain p-1"
                            style={{ backgroundColor: '#FAF4EC', border: '1px solid var(--color-borde)' }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'img/torta-mil-sabores.png';
                            }}
                          />
                        </td>
                        <td>
                          <code style={{ color: 'var(--color-espresso)' }}>{p.id}</code>
                        </td>
                        <td>
                          <div className="fw-bold" style={{ color: 'var(--color-espresso)' }}>{p.nombre}</div>
                          {p.destacado && (
                            <span className="badge me-1" style={{ backgroundColor: 'var(--color-caramelo)', color: '#FFFFFF' }}>Destacado</span>
                          )}
                          {p.enOferta && (
                            <span className="badge me-1" style={{ backgroundColor: '#B54234', color: '#FFFFFF' }}>Oferta</span>
                          )}
                          {isCritical && (
                            <span className="badge bg-danger text-white">Stock Crítico</span>
                          )}
                        </td>
                        <td>
                          <span className="badge" style={{ backgroundColor: '#FAF4EC', color: 'var(--color-espresso)', border: '1px solid var(--color-borde)' }}>
                            {p.categoria}
                          </span>
                        </td>
                        <td className="text-end fw-bold" style={{ color: Number(p.precio) === 0 ? '#2D6A4F' : 'var(--color-espresso)' }}>
                          {formatPrice(p.precio)}
                        </td>
                        <td className="text-center">
                          <span
                            className="badge"
                            style={{
                              backgroundColor: isCritical ? '#B54234' : '#2D6A4F',
                              color: '#FFFFFF'
                            }}
                          >
                            {p.stock} un.
                          </span>
                        </td>
                        <td className="text-center">
                          {p.stock > 0 ? (
                            <span className="small fw-semibold" style={{ color: '#2D6A4F' }}>Disponible</span>
                          ) : (
                            <span className="small fw-semibold" style={{ color: '#B54234' }}>Agotado</span>
                          )}
                        </td>
                        <td className="text-center">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              title="Ver Detalle del Producto"
                              onClick={() => setDetailProduct(p)}
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary"
                                  title="Editar Producto"
                                  onClick={() => handleOpenEdit(p)}
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title="Eliminar Producto"
                                  onClick={() => handleDelete(p.id, p.nombre)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Detalle de Producto (Disponible para Administrador y Vendedor) */}
      {detailProduct && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(32, 22, 16, 0.65)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '8px', overflow: 'hidden' }}>
              <div className="modal-header text-white" style={{ backgroundColor: '#201610', borderBottom: '1px solid var(--color-borde)' }}>
                <h5 className="modal-title" style={{ fontFamily: 'var(--fuente-titulos)' }}>
                  <i className="bi bi-box-seam me-2" style={{ color: 'var(--color-caramelo)' }}></i>
                  Detalle del Producto · {detailProduct.id}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setDetailProduct(null)} aria-label="Cerrar"></button>
              </div>
              <div className="modal-body p-4" style={{ backgroundColor: '#FAF7F2' }}>
                <div className="row g-4 align-items-center">
                  <div className="col-md-5 text-center">
                    <img
                      src={detailProduct.imagen || 'img/torta-mil-sabores.png'}
                      alt={detailProduct.nombre}
                      className="img-fluid rounded-3 p-2"
                      style={{ maxHeight: '240px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-borde)', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'img/torta-mil-sabores.png';
                      }}
                    />
                  </div>
                  <div className="col-md-7">
                    <span className="badge mb-2" style={{ backgroundColor: '#FAF4EC', color: 'var(--color-espresso)', border: '1px solid var(--color-borde)' }}>
                      {detailProduct.categoria}
                    </span>
                    <h4 className="fw-bold mb-2" style={{ fontFamily: 'var(--fuente-titulos)', color: 'var(--color-espresso)' }}>
                      {detailProduct.nombre}
                    </h4>
                    <p className="small text-muted mb-3">
                      {detailProduct.descripcion || 'Sin descripción registrada.'}
                    </p>
                    <div className="row g-2 small">
                      <div className="col-6">
                        <div className="p-2 rounded bg-white border">
                          <span className="text-muted d-block">Precio</span>
                          <strong style={{ color: 'var(--color-caramelo)', fontSize: '1.05rem' }}>{formatPrice(detailProduct.precio)}</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-2 rounded bg-white border">
                          <span className="text-muted d-block">Stock / Umbral Crítico</span>
                          <strong style={{ color: isProductCritical(detailProduct) ? '#B54234' : '#2D6A4F' }}>
                            {detailProduct.stock} un. (crítico ≤ {detailProduct.stockCritico ?? 6})
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--color-borde)' }}>
                <button type="button" className="boton boton-secundario btn-baker" onClick={() => setDetailProduct(null)}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal CRUD Producto (Solo Administrador) */}
      {isAdmin && modalOpen && (
        <ProductModal
          product={editingProduct}
          categories={categories}
          onSave={handleSaveProduct}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}