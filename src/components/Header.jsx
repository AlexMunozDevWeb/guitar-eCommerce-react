import { useEffect, useRef, useState } from "react";
import { MAX_ITEMS_CART, MIN_ITEMS_CART } from "../hooks/useCart";
import { formatCurrency } from "../helpers/formatCurrency";

export default function Header({
  cart,
  emptyCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  isEmpty,
  cartTotal,
}) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartRef = useRef(null);
  const toggleRef = useRef(null);

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  // Cierra el carrito al pulsar Escape o al hacer clic fuera de él.
  useEffect(() => {
    if (!isCartOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsCartOpen(false);
        toggleRef.current?.focus();
      }
    }

    function handlePointerDown(event) {
      if (!cartRef.current?.contains(event.target)) {
        setIsCartOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isCartOpen]);

  return (
    <header className="py-5 header">
      <div className="container-xl">
        <div className="row justify-content-center justify-content-md-between">
          <div className="col-8 col-md-3">
            <a href="/">
              <img
                className="img-fluid"
                src="/img/logo.svg"
                alt="GuitarLA, ir al inicio"
              />
            </a>
          </div>
          <nav
            className="col-md-6 a mt-5 d-flex align-items-start justify-content-end"
            aria-label="Carrito de compras"
          >
            <div className="carrito" ref={cartRef}>
              <button
                ref={toggleRef}
                type="button"
                className="carrito-toggle"
                onClick={() => setIsCartOpen((open) => !open)}
                aria-expanded={isCartOpen}
                aria-controls="carrito"
                aria-label={`${isCartOpen ? "Cerrar" : "Abrir"} carrito, ${totalItems} ${totalItems === 1 ? "producto" : "productos"}`}
              >
                <img className="img-fluid" src="/img/carrito.png" alt="" />
                {totalItems > 0 && (
                  <span className="carrito-badge" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </button>

              <div
                id="carrito"
                className={`bg-white p-3 ${isCartOpen ? "is-open" : ""}`}
              >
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
                        {cart.map((guitar) => (
                          <tr key={guitar.id}>
                            <td>
                              <img
                                className="img-fluid"
                                src={`/img/${guitar.image}.jpg`}
                                alt={`Guitarra ${guitar.name}`}
                              />
                            </td>
                            <td>{guitar.name}</td>
                            <td className="fw-bold">
                              {formatCurrency(guitar.price)}
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <button
                                  type="button"
                                  className="btn btn-dark"
                                  onClick={() => decreaseQuantity(guitar.id)}
                                  disabled={guitar.quantity <= MIN_ITEMS_CART}
                                  aria-label={`Disminuir cantidad de ${guitar.name}`}
                                >
                                  -
                                </button>
                                <span aria-live="polite">{guitar.quantity}</span>
                                <button
                                  type="button"
                                  className="btn btn-dark"
                                  onClick={() => increaseQuantity(guitar.id)}
                                  disabled={guitar.quantity >= MAX_ITEMS_CART}
                                  aria-label={`Aumentar cantidad de ${guitar.name}`}
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td>
                              <button
                                className="btn btn-danger"
                                type="button"
                                onClick={() => removeFromCart(guitar.id)}
                                aria-label={`Eliminar ${guitar.name} del carrito`}
                              >
                                X
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-end">
                      Total a pagar:{" "}
                      <span className="fw-bold">
                        {formatCurrency(cartTotal)}
                      </span>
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
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
