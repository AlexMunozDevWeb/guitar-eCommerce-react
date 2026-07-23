import { useState, useEffect, useMemo } from 'react';
import { db } from '../data/db';
import { toast } from 'react-toastify';

export const useCart = () => {
  const initialCart = () => {
    const localStorageCart = localStorage.getItem('cart');
    return localStorageCart ? JSON.parse(localStorageCart) : [];
  };

  const [data] = useState(db);
  const [cart, setCart] = useState(initialCart);

  const MAX_ITEMS_CART = 5;
  const MIN_ITEMS_CART = 1;

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  function toastTreatment(stateToast) {
    switch (stateToast) {
      case 'add':
        toast.success('Agregado al Carrito', {
          position: 'top-center',
          autoClose: 2000,
        });
        break;

      case 'addQuantity':
        toast.success('Agregado al Carrito', {
          position: 'top-center',
          autoClose: 2000,
        });
        break;

      case 'remove':
      case 'decreaseQuantity':
        toast.warning('Eliminado del Carrito', {
          position: 'top-center',
          autoClose: 2000,
        });
        break;

      case 'removeItem':
        toast.warning('Eliminado del Carrito', {
          position: 'top-center',
          autoClose: 2000,
        });
        break;

      case 'cleaningCart':
        toast.error('Se ha vaciado el carrito', {
          position: 'top-center',
          autoClose: 2000,
        });
        break;

      default:
        break;
    }
  }

  function emptyCart() {
    toastTreatment('cleaningCart');
    setCart([]);
  }

  function addToCart(item) {
    const itemExists = cart.findIndex((guitar) => guitar.id === item.id);

    if (itemExists >= 0) {
      if (cart[itemExists].quantity >= MAX_ITEMS_CART) return;

      toastTreatment('addQuantity');

      const updatedCart = cart.map((guitar) => {
        if (guitar.id === item.id) {
          return { ...guitar, quantity: guitar.quantity + 1 };
        }
        return guitar;
      });
      setCart(updatedCart);
    } else {
      toastTreatment('add');
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  }

  function removeFromCart(id) {
    toastTreatment('removeItem');
    setCart((prevCart) => prevCart.filter((guitar) => guitar.id !== id));
  }

  function increaseQuantity(id) {
    const updatedCart = cart.map((item) => {
      if (item.id === id && item.quantity < MAX_ITEMS_CART) {
        toastTreatment('addQuantity');
        return { ...item, quantity: item.quantity + 1 };
      }
      return item;
    });
    setCart(updatedCart);
  }

  function decreaseQuantity(id) {
    const updatedCart = cart.map((item) => {
      if (item.id === id && item.quantity > MIN_ITEMS_CART) {
        toastTreatment('decreaseQuantity');
        return { ...item, quantity: item.quantity - 1 };
      }
      return item;
    });
    setCart(updatedCart);
  }

  const isEmpty = useMemo(() => cart.length === 0, [cart]);

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.quantity * item.price, 0),
    [cart]
  );

  return {
    data,
    cart,
    removeFromCart,
    decreaseQuantity,
    increaseQuantity,
    emptyCart,
    addToCart,
    isEmpty,
    cartTotal,
  };
};
