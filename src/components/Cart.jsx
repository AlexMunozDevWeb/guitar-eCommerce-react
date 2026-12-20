import { useCart } from "../hooks/useCart";
import { formatCurrency } from "../helpers/formatCurrency";
import CartItem from "./CartItem";

export default function Cart({ id, isOpen }) {
  const { cart, isEmpty, cartTotal, emptyCart } = useCart();

  return (
    <div id={id} className={`bg-white p-3 ${isOpen ? "is-open" : ""}`}>
      {isEmpty ? (
        <p className="text-center">El carrito está vacío</p>
      ) : (
        <>
          <table className="w-100 table align-middle">
            <thead>
              <tr>
                <th scope="col">Imagen</th>
                <th scope="col">Nombre</th>
                <th scope="col">Precio</th>
                <th scope="col">Cantidad</th>
                <th scope="col">
                  <span className="visually-hidden">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </tbody>
          </table>
          <p className="text-end">
            Total a pagar:{" "}
            <span className="fw-bold">{formatCurrency(cartTotal)}</span>
          </p>
          <button
            type="button"
            className="btn btn-dark w-100 mt-3 p-2"
            onClick={emptyCart}
          >
            Vaciar carrito
          </button>
        </>
      )}
    </div>
  );
}
