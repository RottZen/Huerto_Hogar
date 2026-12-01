const PRODUCTO_HOST = import.meta.env.VITE_PRODUCTO_API_URL || 'http://localhost:8080';
const USUARIO_HOST = import.meta.env.VITE_USUARIO_API_URL || 'http://localhost:8081';
const PEDIDO_HOST = import.meta.env.VITE_PEDIDO_API_URL || 'http://localhost:8082';

export const PRODUCTOS_API = `${PRODUCTO_HOST}/api/v1/productos`;
export const AUTH_API = `${USUARIO_HOST}/api/v1/auth`;
export const USUARIOS_API = `${USUARIO_HOST}/api/v1/usuarios`;
export const PEDIDOS_API = `${PEDIDO_HOST}/api/v1/pedidos`;
