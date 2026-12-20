import { useCart } from "../hooks/useCart";
import { formatCurrency } from "../helpers/formatCurrency";

export default function Guitar({ guitar }) {
  const { addToCart } = useCart();
  const { name, description, price, image } = guitar;

  return (
    <div className="col-md-6 col-lg-4 my-4 row align-items-center">
      <div className="col-4">
        <img
          className="img-fluid"
          src={`/img/${image}.webp`}
          alt={`Guitarra ${name}`}
          loading="lazy"
        />
      </div>

      <div className="col-8">
        <h3 className="text-black fs-4 fw-bold text-uppercase">{name}</h3>
        <p>{description}</p>
        <p className="fw-black text-primary fs-3">{formatCurrency(price)}</p>
        <button
          type="button"
          className="btn btn-dark w-100"
          onClick={() => addToCart(guitar)}
          aria-label={`Agregar ${name} al carrito`}
        >
          Agregar al carrito
        </button>
      </div>
    </div>
  );
}
