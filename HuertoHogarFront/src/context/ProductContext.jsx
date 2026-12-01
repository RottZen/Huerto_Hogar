/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { PRODUCTOS_API } from '../config/api';

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const { authHeader } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(PRODUCTOS_API)
      .then((res) => {
        if (!res.ok) throw new Error('Error al cargar productos');
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error conectando a Spring Boot:', error);
        setLoading(false);
      });
  }, []);

  const addProduct = useCallback(async (product) => {
    try {
      const res = await fetch(PRODUCTOS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const nuevoProducto = await res.json();
        setProducts((prev) => [...prev, nuevoProducto]);
      }
    } catch (error) {
      console.error('Error al guardar producto:', error);
    }
  }, [authHeader]);

  const updateProduct = useCallback(async (id, updatedProduct) => {
    try {
      const res = await fetch(`${PRODUCTOS_API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(updatedProduct),
      });
      if (res.ok) {
        const productoModificado = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === id ? productoModificado : p)));
      }
    } catch (error) {
      console.error('Error al actualizar producto:', error);
    }
  }, [authHeader]);

  const deleteProduct = useCallback(async (id) => {
    try {
      const res = await fetch(`${PRODUCTOS_API}/${id}`, {
        method: 'DELETE',
        headers: { ...authHeader() },
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error('Error al eliminar producto:', error);
    }
  }, [authHeader]);

  const value = useMemo(
    () => ({ products, loading, addProduct, updateProduct, deleteProduct }),
    [products, loading, addProduct, updateProduct, deleteProduct]
  );

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};
