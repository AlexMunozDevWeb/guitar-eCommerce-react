import { useState, useEffect, useMemo } from 'react';
import { db } from '../data/db';
import { toast } from 'react-toastify';

export const MAX_ITEMS_CART = 5;
export const MIN_ITEMS_CART = 1;

const STORAGE_KEY = 'cart';
const TOAST_OPTIONS = { position: 'top-center', autoClose: 2000 };

// Lee el carrito guardado de forma segura. Solo se conservan { id, quantity }
// de productos que siguen existiendo en el catálogo, así los precios y nombres
// siempre salen de `db` y un valor corrupto no rompe la aplicación.
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(stored)) return [];

    return stored
      .filter(
        (item) =>
          item &&
          db.some((guitar) => guitar.id === item.id) &&
          Number.isInteger(item.quantity)
      )
      .map(({ id, quantity }) => ({
        id,
        quantity: Math.min(Math.max(quantity, MIN_ITEMS_CART), MAX_ITEMS_CART),
      }));
  } catch {
    return [];
  }
}

export const useCart = () => {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // localStorage puede no estar disponible (modo privado, cuota llena…)
    }
  }, [cart]);

  const getQuantity = (id) =>
    cart.find((item) => item.id === id)?.quantity ?? 0;

  function addToCart(guitar) {
    const quantity = getQuantity(guitar.id);

    if (quantity >= MAX_ITEMS_CART) {
      toast.info(`Máximo ${MAX_ITEMS_CART} unidades por producto`, TOAST_OPTIONS);
      return;
    }

    toast.success('Agregado al carrito', TOAST_OPTIONS);
    setCart((prevCart) => {
      const exists = prevCart.some((item) => item.id === guitar.id);
      if (!exists) return [...prevCart, { id: guitar.id, quantity: 1 }];

      return prevCart.map((item) =>
        item.id === guitar.id
          ? { ...item, quantity: Math.min(item.quantity + 1, MAX_ITEMS_CART) }
          : item
      );
    });
  }

  function removeFromCart(id) {
    toast.warning('Eliminado del carrito', TOAST_OPTIONS);
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  }

  function increaseQuantity(id) {
    if (getQuantity(id) >= MAX_ITEMS_CART) {
      toast.info(`Máximo ${MAX_ITEMS_CART} unidades por producto`, TOAST_OPTIONS);
      return;
    }

    toast.success('Agregado al carrito', TOAST_OPTIONS);
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(item.quantity + 1, MAX_ITEMS_CART) }
          : item
      )
    );
  }

  function decreaseQuantity(id) {
    if (getQuantity(id) <= MIN_ITEMS_CART) return;

    toast.warning('Eliminado del carrito', TOAST_OPTIONS);
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(item.quantity - 1, MIN_ITEMS_CART) }
          : item
      )
    );
  }

  function emptyCart() {
    toast.error('Se ha vaciado el carrito', TOAST_OPTIONS);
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

  const isEmpty = cartItems.length === 0;

  const cartTotal = useMemo(
    () =>
      cartItems.reduce((total, item) => total + item.quantity * item.price, 0),
    [cartItems]
  );

  return {
    data: db,
    cart: cartItems,
    removeFromCart,
    decreaseQuantity,
    increaseQuantity,
    emptyCart,
    addToCart,
    isEmpty,
    cartTotal,
  };
};
