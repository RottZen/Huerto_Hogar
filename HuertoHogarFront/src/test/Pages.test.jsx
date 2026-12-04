import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { Inicio, Catalogo, Carrito, Login, Admin } from '../pages';
import { ProductContext } from '../context/ProductContext';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import '@testing-library/jest-dom';

const mockProducts = [
  { id: 1, name: 'Semillas de Tomate', price: 1500, categoria: 'organicos' },
  { id: 2, name: 'Tierra de Hoja', price: 3000, categoria: 'organicos' },
  { id: 3, name: 'Macetero', price: 5000, categoria: 'organicos' },
];

describe('Componentes de Páginas', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Página Inicio', () => {
    it('PU-022: debe renderizar la sección principal y los productos destacados', () => {
      render(
        <MemoryRouter>
          <ProductContext.Provider value={{ products: mockProducts }}>
            <CartContext.Provider value={{}}>
              <Inicio />
            </CartContext.Provider>
          </ProductContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText(/Del campo a tu deleite/i)).toBeInTheDocument();
      expect(screen.getByText(/Productos destacados/i)).toBeInTheDocument();
      expect(screen.getByText(/Ir al Catálogo/i)).toBeInTheDocument();
      expect(screen.getByText('Semillas de Tomate')).toBeInTheDocument();
      expect(screen.getByText('Tierra de Hoja')).toBeInTheDocument();
      expect(screen.getByText('Macetero')).toBeInTheDocument();
    });
  });

  describe('Página Catalogo', () => {
    it('PU-023: debe renderizar los productos y filtrar por término de búsqueda', () => {
      render(
        <MemoryRouter>
          <ProductContext.Provider value={{ products: mockProducts }}>
            <CartContext.Provider value={{}}>
              <Catalogo />
            </CartContext.Provider>
          </ProductContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText('Nuestro Catálogo')).toBeInTheDocument();
      expect(screen.getByText('Semillas de Tomate')).toBeInTheDocument();
      expect(screen.getByText('Tierra de Hoja')).toBeInTheDocument();
      expect(screen.getByText('Macetero')).toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText(/Buscar producto.../i);
      fireEvent.change(searchInput, { target: { value: 'Tomate' } });

      expect(screen.getByText('Semillas de Tomate')).toBeInTheDocument();
      expect(screen.queryByText('Macetero')).not.toBeInTheDocument();
    });
  });

  describe('Página Carrito', () => {
    it('PU-024: debe mostrar el mensaje de carrito vacío cuando no hay productos', () => {
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: null, authHeader: () => ({}), refreshSession: vi.fn() }}>
            <ProductContext.Provider value={{ refreshProducts: vi.fn() }}>
              <CartContext.Provider value={{ cart: [], cartTotal: 0 }}>
                <Carrito />
              </CartContext.Provider>
            </ProductContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText(/El carrito está vacío./i)).toBeInTheDocument();
    });

    it('PU-025: debe renderizar los ítems del carrito, actualizar cantidad y confirmar el pedido', async () => {
      const mockUpdate = vi.fn();
      const mockRemove = vi.fn();
      const mockClear = vi.fn();
      const mockRefresh = vi.fn();
      const mockRefreshProducts = vi.fn();
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ codigo: 'HH-1001' }),
      });

      render(
        <MemoryRouter>
          <AuthContext.Provider
            value={{
              user: { id: 2, email: 'cliente@correo.com', role: 'user' },
              authHeader: () => ({ Authorization: 'Bearer token' }),
              refreshSession: mockRefresh,
            }}
          >
            <ProductContext.Provider value={{ refreshProducts: mockRefreshProducts }}>
              <CartContext.Provider
                value={{
                  cart: [{ id: 1, name: 'Semillas de Tomate', price: 1500, quantity: 2, image: '' }],
                  updateQuantity: mockUpdate,
                  removeFromCart: mockRemove,
                  clearCart: mockClear,
                  cartTotal: 3000,
                }}
              >
                <Carrito />
              </CartContext.Provider>
            </ProductContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText('Tu Carrito de Compras')).toBeInTheDocument();
      expect(screen.getByText('Semillas de Tomate')).toBeInTheDocument();

      const plusBtn = screen.getByText('+');
      fireEvent.click(plusBtn);
      expect(mockUpdate).toHaveBeenCalledWith(1, 3);

      const checkoutBtn = screen.getByRole('button', { name: /Confirmar Pedido/i });
      await act(async () => {
        fireEvent.click(checkoutBtn);
      });

      expect(mockClear).toHaveBeenCalled();
      expect(mockRefresh).toHaveBeenCalled();
      expect(mockRefreshProducts).toHaveBeenCalled();
      expect(screen.getByRole('alert')).toHaveTextContent(/Pedido confirmado/i);
      expect(screen.getByText('HH-1001')).toBeInTheDocument();
    });
  });

  describe('Página Login', () => {
    it('PU-026: debe renderizar las pestañas y permitir iniciar sesión correctamente', async () => {
      const mockLogin = vi.fn().mockResolvedValue({ success: true, user: { role: 'user' } });

      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ login: mockLogin, register: vi.fn() }}>
            <Login />
          </AuthContext.Provider>
        </MemoryRouter>
      );

      const emailInput = screen.getByPlaceholderText(/ejemplo@correo.cl/i);
      const passwordInput = screen.getByPlaceholderText(/••••••/i);

      fireEvent.change(emailInput, { target: { value: 'test@huerto.cl' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      const submitBtn = screen.getByRole('button', { name: /Ingresar/i });

      await act(async () => {
        fireEvent.click(submitBtn);
      });

      expect(mockLogin).toHaveBeenCalledWith('test@huerto.cl', 'password123');
    });
  });

  describe('Página Admin', () => {
    it('PU-027: debe bloquear el acceso al panel si el usuario es cliente', () => {
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: { email: 'user@user.com', role: 'user' }, authHeader: () => ({}) }}>
            <ProductContext.Provider value={{ products: [], addProduct: vi.fn(), deleteProduct: vi.fn() }}>
              <Admin />
            </ProductContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.queryByText(/Panel de Administración/i)).not.toBeInTheDocument();
    });

    it('PU-028: debe renderizar el panel de administración y permitir agregar un producto', async () => {
      const mockAddProduct = vi.fn().mockResolvedValue({ success: true });

      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: { email: 'admin@admin.com', role: 'admin' }, authHeader: () => ({}) }}>
            <ProductContext.Provider value={{ products: mockProducts, addProduct: mockAddProduct, deleteProduct: vi.fn() }}>
              <Admin />
            </ProductContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText(/Panel de Administración/i)).toBeInTheDocument();

      const openAddBtn = screen.getByRole('button', { name: /\+ Nuevo Producto/i });
      fireEvent.click(openAddBtn);

      expect(screen.getByText(/Agregar Nuevo Producto/i)).toBeInTheDocument();

      fireEvent.change(screen.getByPlaceholderText(/Ej: FR004/i), { target: { value: 'FR004' } });
      fireEvent.change(screen.getByPlaceholderText(/Ej: Frutillas Frescas/i), { target: { value: 'Frutillas Frescas' } });

      const inputs = screen.getAllByRole('spinbutton');
      fireEvent.change(inputs[0], { target: { value: '8990' } });
      fireEvent.change(inputs[1], { target: { value: '10' } });

      const textboxes = screen.getAllByRole('textbox');
      // [0] = codigo, [1] = nombre, [2] = unidad, [3] = imagen
      fireEvent.change(textboxes[2], { target: { value: 'kg' } });
      fireEvent.change(screen.getByDisplayValue('/assets/img/logo.png'), {
        target: { value: 'https://example.com/frutillas.jpg' },
      });

      const saveBtn = screen.getByRole('button', { name: /Guardar Producto en Catálogo/i });

      await act(async () => {
        fireEvent.click(saveBtn);
      });

      expect(mockAddProduct).toHaveBeenCalled();
    });
  });
});
