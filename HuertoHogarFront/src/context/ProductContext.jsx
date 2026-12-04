/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { PRODUCTOS_API } from '../config/api';

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const { authHeader } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(PRODUCTOS_API);
      if (!res.ok) throw new Error('Error al cargar productos');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error conectando a Spring Boot:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const addProduct = useCallback(async (product) => {
    try {
      const res = await fetch(PRODUCTOS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(product),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.message || 'No se pudo agregar el producto.' };
      }
      const nuevoProducto = await res.json();
      setProducts((prev) => [...prev, nuevoProducto]);
      return { success: true, data: nuevoProducto };
    } catch (error) {
      console.error('Error al guardar producto:', error);
      return { success: false, message: 'No se pudo conectar con el servidor de productos.' };
    }
  }, [authHeader]);

  const updateProduct = useCallback(async (id, updatedProduct) => {
    try {
      const res = await fetch(`${PRODUCTOS_API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(updatedProduct),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.message || 'No se pudo actualizar el producto.' };
      }
      const productoModificado = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === id ? productoModificado : p)));
      return { success: true, data: productoModificado };
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      return { success: false, message: 'No se pudo conectar con el servidor de productos.' };
    }
  }, [authHeader]);

  const deleteProduct = useCallback(async (id) => {
    try {
      const res = await fetch(`${PRODUCTOS_API}/${id}`, {
        method: 'DELETE',
        headers: { ...authHeader() },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.message || 'No se pudo eliminar el producto.' };
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      return { success: false, message: 'No se pudo conectar con el servidor de productos.' };
    }
  }, [authHeader]);

  const value = useMemo(
    () => ({ products, loading, refreshProducts, addProduct, updateProduct, deleteProduct }),
    [products, loading, refreshProducts, addProduct, updateProduct, deleteProduct]
  );

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};
