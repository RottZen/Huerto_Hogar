import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import Alert from '../components/Alert';

describe('Componentes Reutilizables', () => {
  describe('Componente Navbar', () => {
    it('PU-011: debe renderizar el logo y los enlaces básicos de navegación', () => {
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: null, logout: vi.fn() }}>
            <CartContext.Provider value={{ cart: [] }}>
              <Navbar />
            </CartContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByRole('link', { name: /^Inicio$/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^Catalogo$/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Mi Cuenta/i })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Panel Admin/i })).not.toBeInTheDocument();
    });

    it('PU-012: debe mostrar el contador de productos en el carrito', () => {
      const mockCart = [
        { id: 1, name: 'Semillas', quantity: 2 },
        { id: 2, name: 'Tierra', quantity: 3 },
      ];

      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: null, logout: vi.fn() }}>
            <CartContext.Provider value={{ cart: mockCart }}>
              <Navbar />
            </CartContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('PU-013: debe mostrar el botón Salir y ejecutar logout cuando hay sesión iniciada', () => {
      const mockLogout = vi.fn();
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: { email: 'test@example.com', role: 'user' }, logout: mockLogout }}>
            <CartContext.Provider value={{ cart: [] }}>
              <Navbar />
            </CartContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      const logoutBtn = screen.getByRole('button', { name: /Salir/i });
      expect(logoutBtn).toBeInTheDocument();

      fireEvent.click(logoutBtn);
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });

    it('PU-014: debe mostrar el enlace Panel Admin para el rol administrador', () => {
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: { email: 'admin@example.com', role: 'admin' }, logout: vi.fn() }}>
            <CartContext.Provider value={{ cart: [] }}>
              <Navbar />
            </CartContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByRole('link', { name: /Panel Admin/i })).toBeInTheDocument();
    });

    it('PU-015: debe ocultar los enlaces de la tienda y el carrito para el rol vendedor', () => {
      render(
        <MemoryRouter>
          <AuthContext.Provider value={{ user: { email: 'vendedor@huertohogar.cl', role: 'vendedor' }, logout: vi.fn() }}>
            <CartContext.Provider value={{ cart: [] }}>
              <Navbar />
            </CartContext.Provider>
          </AuthContext.Provider>
        </MemoryRouter>
      );

      expect(screen.getByRole('link', { name: /Panel Vendedor/i })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /^Inicio$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /^Catalogo$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Carrito/i })).not.toBeInTheDocument();
    });
  });

  describe('Componente Footer', () => {
    it('PU-016: debe renderizar los derechos de autor y el nombre de la marca', () => {
      render(<Footer />);
      expect(screen.getByText(/HuertoHogar/i)).toBeInTheDocument();
      expect(screen.getByText(/Todos los derechos reservados/i)).toBeInTheDocument();
    });
  });

  describe('Componente ProductCard', () => {
    const mockProduct = {
      id: 101,
      name: 'Macetero Ecológico',
      price: 4500,
      description: 'Macetero biodegradable para huerto urbano.',
      image: 'https://example.com/macetero.jpg',
    };

    it('PU-017: debe renderizar correctamente los detalles del producto', () => {
      render(
        <CartContext.Provider value={{ addToCart: vi.fn() }}>
          <ProductCard product={mockProduct} />
        </CartContext.Provider>
      );

      expect(screen.getByText('Macetero Ecológico')).toBeInTheDocument();
      expect(screen.getByText('$4.500')).toBeInTheDocument();

      const image = screen.getByRole('img', { name: 'Macetero Ecológico' });
      expect(image).toHaveAttribute('src', 'https://example.com/macetero.jpg');
    });

    it('PU-018: debe ejecutar la función personalizada onAddToCart al hacer clic en agregar', () => {
      const handleAddToCart = vi.fn();
      render(
        <CartContext.Provider value={{ addToCart: vi.fn() }}>
          <ProductCard product={mockProduct} onAddToCart={handleAddToCart} />
        </CartContext.Provider>
      );

      const button = screen.getByRole('button', { name: /Agregar al carrito/i });
      fireEvent.click(button);

      expect(handleAddToCart).toHaveBeenCalledTimes(1);
      expect(handleAddToCart).toHaveBeenCalledWith(mockProduct);
    });

    it('PU-019: debe usar CartContext.addToCart cuando no se pasa una función personalizada', () => {
      const mockContextAddToCart = vi.fn();
      render(
        <CartContext.Provider value={{ addToCart: mockContextAddToCart }}>
          <ProductCard product={mockProduct} />
        </CartContext.Provider>
      );

      const button = screen.getByRole('button', { name: /Agregar al carrito/i });
      fireEvent.click(button);

      expect(mockContextAddToCart).toHaveBeenCalledTimes(1);
      expect(mockContextAddToCart).toHaveBeenCalledWith(mockProduct);
      expect(screen.getByRole('button', { name: /¡Agregado al carrito!/i })).toBeInTheDocument();
    });
  });

  describe('Componente Alert', () => {
    it('PU-020: debe renderizar el mensaje con el atributo role="alert"', () => {
      render(<Alert type="success" message="Operación exitosa" />);
      const alertElem = screen.getByRole('alert');
      expect(alertElem).toBeInTheDocument();
      expect(screen.getByText('Operación exitosa')).toBeInTheDocument();
    });

    it('PU-021: debe renderizar el botón de cierre y ocultar la alerta al hacer clic', () => {
      const handleClose = vi.fn();
      render(<Alert type="danger" message="Error de prueba" dismissible onClose={handleClose} />);
      const closeBtn = screen.getByRole('button', { name: /cerrar notificación/i });
      expect(closeBtn).toBeInTheDocument();
      fireEvent.click(closeBtn);
      expect(handleClose).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
