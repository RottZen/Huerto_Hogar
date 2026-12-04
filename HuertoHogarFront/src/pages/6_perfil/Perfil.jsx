import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { PEDIDOS_API, USUARIOS_API } from '../../config/api';

const ESTADOS_PEDIDO = ['Pedido Confirmado', 'En Preparacion', 'En Camino', 'Entregado'];

const Perfil = () => {
  const { user, logout, authHeader, updateUser, refreshSession } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    address: '',
    city: 'Santiago',
  });
  const [pedidos, setPedidos] = useState([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  useEffect(() => {
    if (!user) return;

    setProfileData((prev) => ({
      ...prev,
      name: user.name || user.email?.split('@')[0] || '',
    }));

    fetch(`${USUARIOS_API}/${user.id}`, {
      headers: { ...authHeader() },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setProfileData({
            name: data.name || user.name || user.email?.split('@')[0] || '',
            phone: data.phone || '',
            address: data.address || '',
            city: data.city || 'Santiago',
          });
        }
      })
      .catch(() => {});

    setLoadingPedidos(true);
    fetch(`${PEDIDOS_API}?usuarioId=${user.id}`, {
      headers: { ...authHeader() },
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
  }, [user, authHeader]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const getInitials = (email) => {
    if (!email) return 'U';
    const parts = email.split('@')[0].split('.');
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  };

  const rolLabel = {
    admin: 'Administrador',
    vendedor: 'Vendedor',
    user: 'Cliente Frecuente',
  }[user?.role] ?? 'Usuario';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveFeedback(null);
    try {
      const res = await fetch(`${USUARIOS_API}/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({
          name: profileData.name,
          phone: profileData.phone,
          address: profileData.address,
          city: profileData.city,
        }),
      });
      if (res.ok) {
        const updated = await res.json().catch(() => null);
        updateUser?.({ name: updated?.name || profileData.name });
        await refreshSession?.();
        setSaveFeedback({ type: 'success', message: 'Tus datos han sido actualizados con éxito.' });
      } else {
        setSaveFeedback({ type: 'danger', message: 'No se pudieron guardar los cambios. Intenta de nuevo.' });
      }
    } catch {
      setSaveFeedback({ type: 'danger', message: 'Error al guardar los datos.' });
    }
  };

  return (
    <div className="row g-4">
      <aside className="col-lg-4">
        <div className="card shadow-sm border-0 text-center p-4 card-perfil-resumen">
          <div className="mb-3">
            <div className="avatar-circle rounded-circle bg-success text-white d-inline-flex align-items-center justify-content-center mx-auto">
              {getInitials(user.email)}
            </div>
          </div>
          <h3 className="mb-1">{user.name || user.email.split('@')[0]}</h3>
          <p className="text-muted small">{rolLabel}</p>
          <hr />
          <div className="text-start mb-3">
            <small className="text-muted d-block">Correo Electronico:</small>
            <span className="fw-semibold">{user.email}</span>
          </div>
          <div className="text-start mb-3">
            <small className="text-muted d-block">Telefono:</small>
            <span className="fw-semibold">{profileData.phone || 'No registrado'}</span>
          </div>

          <div className="p-3 bg-light rounded text-start mt-2">
            <span className="badge bg-warning text-dark mb-1">Programa HuertoPuntos</span>
            <h4 className="m-0 text-success fw-bold">{user.puntos ?? 0} Puntos</h4>
            <small className="text-muted">
              Equivale a ${((user.puntos ?? 0) * 10).toLocaleString('es-CL')} CLP de descuento
            </small>
          </div>

          <div className="mt-4">
            <button onClick={logout} className="btn btn-outline-danger w-100 fw-semibold">
              Cerrar Sesion
            </button>
          </div>
        </div>
      </aside>

      <section className="col-lg-8">
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body p-4">
            <h3 className="card-title mb-4">Actualizar Mis Datos</h3>
            {saveFeedback && (
              <div className={`alert alert-${saveFeedback.type}`} role="alert">
                {saveFeedback.message}
              </div>
            )}
            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="perfil-nombre" className="form-label">Nombre Completo</label>
                  <input
                    type="text"
                    className="form-control"
                    id="perfil-nombre"
                    value={profileData.name}
                    onChange={(e) => setProfileData((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="perfil-telefono" className="form-label">Numero de Contacto</label>
                  <input
                    type="tel"
                    className="form-control"
                    id="perfil-telefono"
                    value={profileData.phone}
                    onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-12">
                  <label htmlFor="perfil-direccion" className="form-label">Direccion de Entrega Predeterminada</label>
                  <input
                    type="text"
                    className="form-control"
                    id="perfil-direccion"
                    value={profileData.address}
                    onChange={(e) => setProfileData((p) => ({ ...p, address: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="perfil-ciudad" className="form-label">Ciudad / Cobertura</label>
                  <select
                    className="form-select"
                    id="perfil-ciudad"
                    value={profileData.city}
                    onChange={(e) => setProfileData((p) => ({ ...p, city: e.target.value }))}
                  >
                    <option value="Santiago">Santiago</option>
                    <option value="Viña del Mar">Viña del Mar</option>
                    <option value="Valparaíso">Valparaíso</option>
                    <option value="Concepción">Concepción</option>
                    <option value="Nacimiento">Nacimiento</option>
                    <option value="Villarrica">Villarrica</option>
                    <option value="Puerto Montt">Puerto Montt</option>
                  </select>
                </div>
                <div className="col-12 text-end">
                  <button type="submit" className="btn btn-primary px-4">Guardar Cambios</button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body p-4">
            <h3 className="card-title mb-3">Historial de Compras</h3>
            {loadingPedidos ? (
              <p className="text-muted mb-0">Cargando historial de pedidos...</p>
            ) : pedidos.length === 0 ? (
              <p className="text-muted mb-0">Aun no has realizado pedidos.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>N° Pedido</th>
                      <th>Fecha</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidos.map((pedido) => (
                      <tr key={pedido.codigo}>
                        <td className="fw-bold">{pedido.codigo}</td>
                        <td>{pedido.fechaPedido}</td>
                        <td>${pedido.total?.toLocaleString('es-CL')} CLP</td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {ESTADOS_PEDIDO[pedido.estado] ?? `Estado ${pedido.estado}`}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() => navigate(`/seguimiento?codigo=${encodeURIComponent(pedido.codigo)}`)}
                          >
                            Rastrear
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
      </section>
    </div>
  );
};

export default Perfil;
