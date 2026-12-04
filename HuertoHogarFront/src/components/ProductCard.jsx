import { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';

const ProductCard = ({ product, onAddToCart, ...restProps }) => {
  const cartContext = useContext(CartContext);
  const addToCart = cartContext?.addToCart;
  const [added, setAdded] = useState(false);

  const currentProduct = product || restProps;
  const { name, price, image, origen, unidad, stock } = currentProduct;
  const sinStock = typeof stock === 'number' && stock <= 0;

  const handleAddToCart = () => {
    if (sinStock) return;
    if (onAddToCart) {
      onAddToCart(currentProduct);
    } else if (addToCart) {
      addToCart(currentProduct);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  const formattedPrice = typeof price === 'number'
    ? `$${price.toLocaleString('es-CL')}`
    : `$${price || 0}`;

  const imageSrc = image || '/assets/img/logo.png';

  return (
    <div className="card h-100 shadow-sm tarjeta-producto">
      <img src={imageSrc} className="card-img-top" alt={name || 'Producto'} />
      <div className="card-body d-flex flex-column">
          <h5 className="card-title">{name}</h5>
          {origen && <p className="card-text text-secondary small mb-1">{origen}</p>}
          <p className="card-text fw-semibold">
              {formattedPrice} {unidad ? `/ ${unidad}` : ''}
          </p>
          <button
            className="btn btn-success mt-auto"
            onClick={handleAddToCart}
            disabled={sinStock}
          >
              {sinStock ? 'Sin stock' : (added ? '¡Agregado al carrito!' : 'Agregar al carrito')}
          </button>
      </div>
    </div>
  );
};

export default ProductCard;
