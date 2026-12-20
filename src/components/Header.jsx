import { useEffect, useRef, useState } from "react";
import { useCart } from "../hooks/useCart";
import Cart from "./Cart";

const CART_ID = "carrito";

export default function Header() {
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartRef = useRef(null);
  const toggleRef = useRef(null);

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

  const itemsLabel = `${totalItems} ${totalItems === 1 ? "producto" : "productos"}`;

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
            className="col-md-6 mt-5 d-flex align-items-start justify-content-end"
            aria-label="Carrito de compras"
          >
            <div className="carrito" ref={cartRef}>
              <button
                ref={toggleRef}
                type="button"
                className="carrito-toggle"
                onClick={() => setIsCartOpen((open) => !open)}
                aria-expanded={isCartOpen}
                aria-controls={CART_ID}
                aria-label={`${isCartOpen ? "Cerrar" : "Abrir"} carrito, ${itemsLabel}`}
              >
                <img className="img-fluid" src="/img/carrito.png" alt="" />
                {totalItems > 0 && (
                  <span className="carrito-badge" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </button>

              <Cart id={CART_ID} isOpen={isCartOpen} />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
