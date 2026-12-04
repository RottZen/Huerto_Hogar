import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import {
  Inicio,
  Catalogo,
  Carrito,
  Login,
  Registro,
  Admin,
  Perfil,
  Seguimiento,
} from './pages';
import { AuthContext } from './context/AuthContext';
import './App.css';

// Ruta que requiere estar autenticado
const ProtectedRoute = ({ children, requireAdmin, requireVendedor, blockVendedor }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  if (requireVendedor && user.role !== 'admin' && user.role !== 'vendedor') {
    return <Navigate to="/" replace />;
  }

  if (blockVendedor && user.role === 'vendedor') {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

// Ruta de tienda publica que restringe el acceso al vendedor
const StoreRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'vendedor') {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />
        <main className="flex-grow-1 container mt-4">
          <Routes>
            <Route path="/" element={<StoreRoute><Inicio /></StoreRoute>} />
            <Route path="/catalogo" element={<StoreRoute><Catalogo /></StoreRoute>} />
            <Route path="/carrito" element={<StoreRoute><Carrito /></StoreRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/seguimiento" element={<StoreRoute><Seguimiento /></StoreRoute>} />
            <Route
              path="/perfil"
              element={
                <ProtectedRoute blockVendedor>
                  <Perfil />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireVendedor>
                  <Admin />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
