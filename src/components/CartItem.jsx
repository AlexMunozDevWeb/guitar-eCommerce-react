import { useCart } from "../hooks/useCart";
import { formatCurrency } from "../helpers/formatCurrency";
import { MAX_ITEMS_CART, MIN_ITEMS_CART } from "../constants/cart";

export default function CartItem({ item }) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();
  const { id, name, image, price, quantity } = item;

  return (
    <tr>
      <td>
        <img className="img-fluid" src={`/img/${image}.webp`} alt={`Guitarra ${name}`} />
      </td>
      <td>{name}</td>
      <td className="fw-bold">{formatCurrency(price)}</td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => decreaseQuantity(id)}
            disabled={quantity <= MIN_ITEMS_CART}
            aria-label={`Disminuir cantidad de ${name}`}
          >
            -
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => increaseQuantity(id)}
            disabled={quantity >= MAX_ITEMS_CART}
            aria-label={`Aumentar cantidad de ${name}`}
          >
            +
          </button>
        </div>
      </td>
      <td>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => removeFromCart(id)}
          aria-label={`Eliminar ${name} del carrito`}
        >
          X
        </button>
      </td>
    </tr>
  );
}
