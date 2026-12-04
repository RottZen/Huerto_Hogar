import { render, screen, act, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { AuthContext, AuthProvider } from '../context/AuthContext';
import { CartContext, CartProvider } from '../context/CartContext';
import { ProductContext, ProductProvider } from '../context/ProductContext';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const AuthTestComponent = () => {
  const { user, login, logout, register } = useContext(AuthContext);
  return (
    <div>
      <div data-testid="user">{user ? user.email : 'Sin usuario'}</div>
      <div data-testid="role">{user ? user.role : 'Sin rol'}</div>
      <button onClick={() => login('admin@huertohogar.cl', 'admin123')}>Iniciar Admin</button>
      <button onClick={() => register('Usuario Prueba', 'test@test.com', 'clave123')}>Registrar Usuario</button>
      <button onClick={() => logout()}>Cerrar Sesión</button>
    </div>
  );
};

const CartTestComponent = () => {
  const { cart, addToCart, cartTotal, removeFromCart, updateQuantity, clearCart } = useContext(CartContext);
  return (
    <div>
      <div data-testid="cart-length">{cart.length}</div>
      <div data-testid="cart-total">{cartTotal}</div>
      <button onClick={() => addToCart({ id: 1, price: 100 })}>Agregar 100</button>
      <button onClick={() => addToCart({ id: 2, price: 200 })}>Agregar 200</button>
      <button onClick={() => updateQuantity(1, 2)}>Actualizar 1 a 2</button>
      <button onClick={() => removeFromCart(1)}>Eliminar 1</button>
      <button onClick={clearCart}>Vaciar</button>
    </div>
  );
};

const ProductTestComponent = () => {
  const { products, addProduct, deleteProduct } = useContext(ProductContext);
  return (
    <div>
      <div data-testid="products-length">{products.length}</div>
      <button onClick={() => addProduct({ name: 'Producto Nuevo', price: 500 })}>Agregar Producto</button>
      <button onClick={() => deleteProduct(products[0]?.id)}>Eliminar Primero</button>
    </div>
  );
};

const mockCatalogo = Array.from({ length: 9 }, (_, i) => ({
  id: i + 1,
  codigo: `PR00${i + 1}`,
  name: `Producto ${i + 1}`,
  price: 1000 + i * 100,
  stock: 10,
}));

describe('Contextos de la Aplicación', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      const method = (options.method || 'GET').toUpperCase();

      if (String(url).includes('/api/v1/auth/login') && method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        const esAdmin = body.email === 'admin@huertohogar.cl';
        return {
          ok: true,
          status: 200,
          json: async () => ({
            token: 'jwt-token-prueba',
            id: esAdmin ? 1 : 2,
            name: esAdmin ? 'Administrador' : 'Usuario Prueba',
            email: body.email,
            role: esAdmin ? 'admin' : 'user',
            puntos: esAdmin ? 0 : 50,
          }),
        };
      }

      if (String(url).includes('/api/v1/auth/register') && method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        return {
          ok: true,
          status: 201,
          json: async () => ({
            id: 2,
            name: body.name,
            email: body.email,
            role: 'user',
            puntos: 50,
          }),
        };
      }

      if (String(url).includes('/api/v1/productos') && method === 'GET') {
        return { ok: true, status: 200, json: async () => mockCatalogo };
      }

      if (String(url).includes('/api/v1/productos') && method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        return { ok: true, status: 201, json: async () => ({ id: 10, ...body }) };
      }

      if (String(url).includes('/api/v1/productos/') && method === 'DELETE') {
        return { ok: true, status: 204, json: async () => ({}) };
      }

      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('AuthContext', () => {
    it('PU-001: debe inicializarse sin usuario autenticado', () => {
      render(
        <AuthProvider>
          <AuthTestComponent />
        </AuthProvider>
      );
      expect(screen.getByTestId('user')).toHaveTextContent('Sin usuario');
    });

    it('PU-002: debe iniciar sesión correctamente como administrador', async () => {
      render(
        <AuthProvider>
          <AuthTestComponent />
        </AuthProvider>
      );
      await act(async () => {
        screen.getByText('Iniciar Admin').click();
      });
      expect(screen.getByTestId('user')).toHaveTextContent('admin@huertohogar.cl');
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    it('PU-003: debe cerrar sesión correctamente', async () => {
      render(
        <AuthProvider>
          <AuthTestComponent />
        </AuthProvider>
      );
      await act(async () => {
        screen.getByText('Iniciar Admin').click();
      });
      await act(async () => {
        screen.getByText('Cerrar Sesión').click();
      });
      expect(screen.getByTestId('user')).toHaveTextContent('Sin usuario');
    });

    it('PU-004: debe registrar un usuario e iniciar sesión automáticamente', async () => {
      render(
        <AuthProvider>
          <AuthTestComponent />
        </AuthProvider>
      );
      await act(async () => {
        screen.getByText('Registrar Usuario').click();
      });
      expect(screen.getByTestId('user')).toHaveTextContent('test@test.com');
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });
  });

  describe('CartContext', () => {
    it('PU-005: debe agregar un producto al carrito y calcular el total', async () => {
      render(
        <CartProvider>
          <CartTestComponent />
        </CartProvider>
      );
      await act(async () => {
        screen.getByText('Agregar 100').click();
      });
      expect(screen.getByTestId('cart-length')).toHaveTextContent('1');
      expect(screen.getByTestId('cart-total')).toHaveTextContent('100');
    });

    it('PU-006: debe actualizar la cantidad de un producto en el carrito', async () => {
      render(
        <CartProvider>
          <CartTestComponent />
        </CartProvider>
      );
      await act(async () => {
        screen.getByText('Agregar 100').click();
      });
      await act(async () => {
        screen.getByText('Actualizar 1 a 2').click();
      });
      expect(screen.getByTestId('cart-total')).toHaveTextContent('200');
    });

    it('PU-007: debe eliminar un producto del carrito', async () => {
      render(
        <CartProvider>
          <CartTestComponent />
        </CartProvider>
      );
      await act(async () => {
        screen.getByText('Agregar 100').click();
      });
      await act(async () => {
        screen.getByText('Eliminar 1').click();
      });
      expect(screen.getByTestId('cart-length')).toHaveTextContent('0');
    });

    it('PU-008: debe vaciar completamente el carrito', async () => {
      render(
        <CartProvider>
          <CartTestComponent />
        </CartProvider>
      );
      await act(async () => {
        screen.getByText('Agregar 100').click();
      });
      await act(async () => {
        screen.getByText('Agregar 200').click();
      });
      await act(async () => {
        screen.getByText('Vaciar').click();
      });
      expect(screen.getByTestId('cart-length')).toHaveTextContent('0');
    });
  });

  describe('ProductContext', () => {
    it('PU-009: debe cargar el catálogo inicial de productos desde la API', async () => {
      render(
        <AuthProvider>
          <ProductProvider>
            <ProductTestComponent />
          </ProductProvider>
        </AuthProvider>
      );
      await waitFor(() => {
        expect(screen.getByTestId('products-length')).toHaveTextContent('9');
      });
    });

    it('PU-010: debe agregar un producto nuevo y eliminar el primero del catálogo', async () => {
      render(
        <AuthProvider>
          <ProductProvider>
            <ProductTestComponent />
          </ProductProvider>
        </AuthProvider>
      );
      await waitFor(() => {
        expect(screen.getByTestId('products-length')).toHaveTextContent('9');
      });

      await act(async () => {
        screen.getByText('Agregar Producto').click();
      });
      await waitFor(() => {
        expect(screen.getByTestId('products-length')).toHaveTextContent('10');
      });

      await act(async () => {
        screen.getByText('Eliminar Primero').click();
      });
      await waitFor(() => {
        expect(screen.getByTestId('products-length')).toHaveTextContent('9');
      });
    });
  });
});
