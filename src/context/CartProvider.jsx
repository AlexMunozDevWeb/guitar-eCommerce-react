import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { db } from "../data/db";
import { CartContext } from "./CartContext";
import {
  CART_STORAGE_KEY,
  MAX_ITEMS_CART,
  MIN_ITEMS_CART,
} from "../constants/cart";

const MAX_ITEMS_MESSAGE = `Máximo ${MAX_ITEMS_CART} unidades por producto`;

const clampQuantity = (quantity) =>
  Math.min(Math.max(quantity, MIN_ITEMS_CART), MAX_ITEMS_CART);

// Lee el carrito guardado de forma segura. Solo se conservan { id, quantity }
// de productos que siguen existiendo en el catálogo, así los precios y nombres
// siempre salen de `db` y un valor corrupto no rompe la aplicación.
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(stored)) return [];

    return stored
      .filter(
        (item) =>
          item &&
          db.some((guitar) => guitar.id === item.id) &&
          Number.isInteger(item.quantity)
      )
      .map(({ id, quantity }) => ({ id, quantity: clampQuantity(quantity) }));
  } catch {
    return [];
  }
}

// Suma `delta` a la cantidad del producto `id`, respetando los límites.
const changeQuantity = (cart, id, delta) =>
  cart.map((item) =>
    item.id === id
      ? { ...item, quantity: clampQuantity(item.quantity + delta) }
      : item
  );

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // localStorage puede no estar disponible (modo privado, cuota llena…)
    }
  }, [cart]);

  const getQuantity = (id) =>
    cart.find((item) => item.id === id)?.quantity ?? 0;

  function addToCart(guitar) {
    const quantity = getQuantity(guitar.id);

    if (quantity >= MAX_ITEMS_CART) {
      toast.info(MAX_ITEMS_MESSAGE);
      return;
    }

    toast.success("Agregado al carrito");
    setCart((prevCart) =>
      prevCart.some((item) => item.id === guitar.id)
        ? changeQuantity(prevCart, guitar.id, 1)
        : [...prevCart, { id: guitar.id, quantity: 1 }]
    );
  }

  function increaseQuantity(id) {
    if (getQuantity(id) >= MAX_ITEMS_CART) {
      toast.info(MAX_ITEMS_MESSAGE);
      return;
    }

    toast.success("Agregado al carrito");
    setCart((prevCart) => changeQuantity(prevCart, id, 1));
  }

  function decreaseQuantity(id) {
    if (getQuantity(id) <= MIN_ITEMS_CART) return;

    toast.warning("Eliminado del carrito");
    setCart((prevCart) => changeQuantity(prevCart, id, -1));
  }

  function removeFromCart(id) {
    toast.warning("Eliminado del carrito");
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  }

  function emptyCart() {
    toast.error("Se ha vaciado el carrito");
    setCart([]);
  }

  // Une las cantidades guardadas con los datos actuales del catálogo.
  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const guitar = db.find((g) => g.id === item.id);
          return guitar ? { ...guitar, quantity: item.quantity } : null;
        })
        .filter(Boolean),
    [cart]
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.quantity * item.price,
    0
  );
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  const value = {
    catalog: db,
    cart: cartItems,
    isEmpty: cartItems.length === 0,
    cartTotal,
    totalItems,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    emptyCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
