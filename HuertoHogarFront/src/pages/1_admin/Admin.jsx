import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ProductContext } from '../../context/ProductContext';
import { Navigate } from 'react-router-dom';
import { PEDIDOS_API } from '../../config/api';

const ESTADOS_PEDIDO = ['Pedido Confirmado', 'En Preparación', 'En Camino', 'Entregado'];

const Admin = () => {
  const { user, authHeader } = useContext(AuthContext);
  const { products, addProduct, updateProduct, deleteProduct } = useContext(ProductContext);

  const [activeTab, setActiveTab] = useState('productos');
  const [pedidos, setPedidos] = useState([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [actionError, setActionError] = useState('');
  const [formData, setFormData] = useState({
    codigo: '', nombre: '', categoria: 'frutas', price: '', stock: '', unidad: '', image: '/assets/img/logo.png', origen: '', descripcion: ''
  });

  const isAdmin = user?.role === 'admin';
  const isVendedor = user?.role === 'vendedor';

  useEffect(() => {
    if (activeTab === 'ordenes' && (isAdmin || isVendedor)) {
      setLoadingPedidos(true);
      fetch(PEDIDOS_API, {
        headers: { ...authHeader() }
      })
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          setPedidos(Array.isArray(data) ? data : []);
          setLoadingPedidos(false);
        })
        .catch(() => {
          setPedidos([]);
          setLoadingPedidos(false);
        });
    }
  }, [activeTab, isAdmin, isVendedor, authHeader]);

  if (!user || (!isAdmin && !isVendedor)) {
    return <Navigate to="/" replace />;
  }

  const resetForm = () => setFormData({
    codigo: '', nombre: '', categoria: 'frutas', price: '', stock: '', unidad: '', image: '/assets/img/logo.png', origen: '', descripcion: ''
  });

  const handleOpenAdd = () => {
    setActionError('');
    resetForm();
    setShowAddModal(true);
  };

  const handleOpenEdit = (product) => {
    setActionError('');
    setSelectedProduct(product);
    setFormData({
      codigo: product.codigo || '',
      nombre: product.name || product.nombre || '',
      categoria: product.categoria || 'frutas',
      price: product.price ?? '',
      stock: product.stock ?? '',
      unidad: product.unidad || '',
      image: product.image || '/assets/img/logo.png',
      origen: product.origen || '',
      descripcion: product.descripcion || '',
    });
    setShowEditModal(true);
  };

  const handleOpenDelete = (product) => {
    setActionError('');
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    const res = await addProduct({
      codigo: formData.codigo,
      name: formData.nombre,
      categoria: formData.categoria,
      price: Number(formData.price),
      stock: Number(formData.stock),
      unidad: formData.unidad,
      image: formData.image,
      origen: formData.origen,
      descripcion: formData.descripcion,
    });
    if (res && res.success === false) {
      setActionError(res.message || 'No se pudo agregar el producto.');
      return;
    }
    setShowAddModal(false);
    resetForm();
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    const res = await updateProduct(selectedProduct.id, {
      ...selectedProduct,
      codigo: formData.codigo,
      name: formData.nombre,
      categoria: formData.categoria,
      price: Number(formData.price),
      stock: Number(formData.stock),
      unidad: formData.unidad,
      image: formData.image,
      origen: formData.origen,
      descripcion: formData.descripcion,
    });
    if (res && res.success === false) {
      setActionError(res.message || 'No se pudo actualizar el producto.');
      return;
    }
    setShowEditModal(false);
  };

  const confirmDelete = async () => {
    setActionError('');
    const res = await deleteProduct(selectedProduct.id);
    if (res && res.success === false) {
      setActionError(res.message || 'No se pudo eliminar el producto.');
      return;
    }
    setShowDeleteModal(false);
  };

  const handleChangeOrderStatus = async (codigo, nuevoEstado) => {
    setActionError('');
    try {
      const res = await fetch(`${PEDIDOS_API}/${codigo}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ estado: Number(nuevoEstado) }),
      });
      if (res.ok) {
        const actualizado = await res.json();
        setPedidos((prev) => prev.map((p) => (p.codigo === codigo ? actualizado : p)));
      } else {
        const err = await res.json().catch(() => ({}));
        setActionError(err.message || 'No se pudo actualizar el estado del pedido.');
      }
    } catch (error) {
      console.error('Error al actualizar estado del pedido:', error);
      setActionError('No se pudo conectar con el servidor de pedidos.');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold fs-4 mb-0" style={{ fontFamily: "'Playfair Display', serif", color: "#198754" }}>
            {isAdmin ? 'Panel de Administración' : 'Panel de Vendedor'}
          </h2>
          <p className="text-muted small mb-0">
            {isAdmin
              ? 'Administra el inventario, catálogo y órdenes de HuertoHogar'
              : 'Visualiza el catálogo de productos y el detalle de órdenes'}
          </p>
        </div>
        {isAdmin && activeTab === 'productos' && (
          <button className="btn btn-success btn-sm shadow-sm rounded-pill px-3 fw-bold" onClick={handleOpenAdd}>
            + Nuevo Producto
          </button>
        )}
      </div>

      {actionError && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {actionError}
          <button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setActionError('')}></button>
        </div>
      )}

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'productos' ? 'active fw-bold text-success' : 'text-muted'}`}
            onClick={() => setActiveTab('productos')}
          >
            Productos ({products.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'ordenes' ? 'active fw-bold text-success' : 'text-muted'}`}
            onClick={() => setActiveTab('ordenes')}
          >
            Órdenes / Pedidos
          </button>
        </li>
      </ul>

      {activeTab === 'productos' && (
        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover table-sm align-middle mb-0" style={{ fontSize: "0.9rem" }}>
                <thead className="bg-success text-white">
                  <tr>
                    <th className="ps-3 rounded-top-left py-2">Cod.</th>
                    <th className="py-2">Imagen</th>
                    <th className="py-2">Nombre</th>
                    <th className="py-2">Categoría</th>
                    <th className="py-2">Precio</th>
                    <th className="py-2">Stock</th>
                    <th className="text-center rounded-top-right py-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="ps-3 fw-bold text-secondary">{p.codigo || p.id}</td>
                      <td>
                        <img
                          src={p.image || 'https://via.placeholder.com/50'}
                          alt={p.name}
                          className="rounded"
                          style={{ width: "40px", height: "40px", objectFit: "cover" }}
                        />
                      </td>
                      <td className="fw-semibold">{p.name}</td>
                      <td><span className="badge bg-light text-dark border">{p.categoria || 'N/A'}</span></td>
                      <td className="text-success fw-bold">${p.price?.toLocaleString('es-CL')}</td>
                      <td>{p.stock || 0} {p.unidad || 'u'}</td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setDetailProduct(p)}>
                          Ver Detalle
                        </button>
                        {isAdmin && (
                          <>
                            <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleOpenEdit(p)}>
                              Editar
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleOpenDelete(p)}>
                              Eliminar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ordenes' && (
        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body p-0">
            {loadingPedidos ? (
              <div className="p-4 text-center text-muted">Cargando órdenes...</div>
            ) : pedidos.length === 0 ? (
              <div className="p-4 text-center text-muted">No hay órdenes registradas.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover table-sm align-middle mb-0" style={{ fontSize: "0.9rem" }}>
                  <thead className="bg-success text-white">
                    <tr>
                      <th className="ps-3 py-2">Código</th>
                      <th className="py-2">Usuario ID</th>
                      <th className="py-2">Fecha</th>
                      <th className="py-2">Estado</th>
                      <th className="py-2">Productos</th>
                      <th className="text-end py-2">Total</th>
                      <th className="pe-3 text-center py-2">Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidos.map((o) => (
                      <tr key={o.codigo}>
                        <td className="ps-3 fw-bold text-success">{o.codigo}</td>
                        <td>#{o.usuarioId}</td>
                        <td>{o.fechaPedido}</td>
                        <td>
                          {isAdmin ? (
                            <select
                              className="form-select form-select-sm"
                              value={o.estado}
                              onChange={(e) => handleChangeOrderStatus(o.codigo, e.target.value)}
                            >
                              {ESTADOS_PEDIDO.map((label, idx) => (
                                <option key={idx} value={idx}>{label}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="badge bg-light text-dark border">
                              {ESTADOS_PEDIDO[o.estado] ?? `Estado ${o.estado}`}
                            </span>
                          )}
                        </td>
                        <td>
                          {(o.items || []).map((it, idx) => (
                            <div key={idx} className="small text-muted">
                              {it.cantidad}x {it.nombre} (${it.precioUnitario?.toLocaleString('es-CL')})
                            </div>
                          ))}
                        </td>
                        <td className="text-end fw-bold">${o.total?.toLocaleString('es-CL')}</td>
                        <td className="pe-3 text-center">
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => setDetailOrder(o)}>
                            Ver Detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Detalle Producto (Admin y Vendedor) */}
      {detailProduct && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-success text-white border-0">
                <h5 className="modal-title fw-bold">Detalle del Producto</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setDetailProduct(null)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="mb-2"><strong>Codigo:</strong> {detailProduct.codigo}</p>
                <p className="mb-2"><strong>Nombre:</strong> {detailProduct.name}</p>
                <p className="mb-2"><strong>Categoria:</strong> {detailProduct.categoria}</p>
                <p className="mb-2"><strong>Precio:</strong> ${detailProduct.price?.toLocaleString('es-CL')} / {detailProduct.unidad}</p>
                <p className="mb-2"><strong>Stock disponible:</strong> {detailProduct.stock}</p>
                <p className="mb-2"><strong>Origen:</strong> {detailProduct.origen || 'No especificado'}</p>
                <p className="mb-0"><strong>Descripcion:</strong> {detailProduct.descripcion || 'Sin descripcion'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Orden (Admin y Vendedor) */}
      {detailOrder && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-success text-white border-0">
                <h5 className="modal-title fw-bold">Detalle de la Orden {detailOrder.codigo}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setDetailOrder(null)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="mb-2"><strong>Usuario ID:</strong> #{detailOrder.usuarioId}</p>
                <p className="mb-2"><strong>Fecha pedido:</strong> {detailOrder.fechaPedido}</p>
                <p className="mb-2"><strong>Entrega estimada:</strong> {detailOrder.fechaEntregaEstimada}</p>
                <p className="mb-3">
                  <strong>Estado:</strong> {ESTADOS_PEDIDO[detailOrder.estado] ?? `Estado ${detailOrder.estado}`}
                </p>
                <h6>Items:</h6>
                <ul className="list-group mb-3">
                  {(detailOrder.items || []).map((it, idx) => (
                    <li key={idx} className="list-group-item d-flex justify-content-between">
                      <span>{it.cantidad}x {it.nombre}</span>
                      <strong>${(it.precioUnitario * it.cantidad).toLocaleString('es-CL')}</strong>
                    </li>
                  ))}
                </ul>
                <div className="text-end fs-5 fw-bold text-success">
                  Total: ${detailOrder.total?.toLocaleString('es-CL')} CLP
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Producto */}
      {isAdmin && showAddModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-success text-white border-0">
                <h5 className="modal-title fw-bold">Agregar Nuevo Producto</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleAddSubmit}>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Código</label>
                    <input type="text" className="form-control" placeholder="Ej: FR004" required value={formData.codigo} onChange={e => setFormData({...formData, codigo: e.target.value})} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Nombre</label>
                    <input type="text" className="form-control" placeholder="Ej: Frutillas Frescas" required value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
                  </div>
                  <div className="row mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Categoría</label>
                      <select className="form-select" required value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})}>
                        <option value="frutas">Frutas</option>
                        <option value="verduras">Verduras</option>
                        <option value="organicos">Orgánicos</option>
                        <option value="lacteos">Lácteos</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Precio ($)</label>
                      <input type="number" min="0" className="form-control" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Stock Inicial</label>
                      <input type="number" min="0" className="form-control" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Unidad (Ej: kg)</label>
                      <input type="text" className="form-control" required value={formData.unidad} onChange={e => setFormData({...formData, unidad: e.target.value})} />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">URL de la Imagen</label>
                    <input type="text" className="form-control" required value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Origen</label>
                    <input type="text" className="form-control" placeholder="Ej: Valle del Maule" value={formData.origen} onChange={e => setFormData({...formData, origen: e.target.value})} />
                  </div>
                  <div className="mb-4">
                    <label className="form-label text-muted small fw-bold">Descripción</label>
                    <textarea className="form-control" rows="2" placeholder="Descripción del producto" value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})}></textarea>
                  </div>
                  <button type="submit" className="btn btn-success w-100 fw-bold rounded-pill">Guardar Producto en Catálogo</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Producto */}
      {isAdmin && showEditModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white border-0">
                <h5 className="modal-title fw-bold">Editar Producto</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleEditSubmit}>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Código</label>
                    <input type="text" className="form-control" required value={formData.codigo} onChange={e => setFormData({...formData, codigo: e.target.value})} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Nombre</label>
                    <input type="text" className="form-control" required value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
                  </div>
                  <div className="row mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Categoría</label>
                      <select className="form-select" required value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})}>
                        <option value="frutas">Frutas</option>
                        <option value="verduras">Verduras</option>
                        <option value="organicos">Orgánicos</option>
                        <option value="lacteos">Lácteos</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Precio ($)</label>
                      <input type="number" min="0" className="form-control" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Stock</label>
                      <input type="number" min="0" className="form-control" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small fw-bold">Unidad (Ej: kg)</label>
                      <input type="text" className="form-control" required value={formData.unidad} onChange={e => setFormData({...formData, unidad: e.target.value})} />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">URL de la Imagen</label>
                    <input type="text" className="form-control" required value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small fw-bold">Origen</label>
                    <input type="text" className="form-control" value={formData.origen} onChange={e => setFormData({...formData, origen: e.target.value})} />
                  </div>
                  <div className="mb-4">
                    <label className="form-label text-muted small fw-bold">Descripción</label>
                    <textarea className="form-control" rows="2" value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})}></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary w-100 fw-bold rounded-pill">Guardar Cambios</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Eliminar Producto */}
      {isAdmin && showDeleteModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-danger text-white border-0">
                <h5 className="modal-title fw-bold">Confirmar Eliminación</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body p-4 text-center">
                <p className="fs-5 mb-4">¿Estás seguro de querer eliminar este elemento?</p>
                <p className="text-muted fw-bold fs-5">{selectedProduct?.name}</p>
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button type="button" className="btn btn-secondary px-4 rounded-pill fw-bold" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                  <button type="button" className="btn btn-danger px-4 rounded-pill fw-bold" onClick={confirmDelete}>Eliminar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Admin;
