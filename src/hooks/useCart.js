import { useState, useEffect, useMemo } from 'react'
import { db } from '../data/db';

import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const useCart = () => {
  const initialCart = () => {
    const localStorageCart = localStorage.getItem('cart');
    return localStorageCart ? JSON.parse(localStorageCart) : [];
  }

  //El state es inmutable
  const [data] = useState(db);
  const [cart, setCart] = useState(initialCart); // Se llena en un array vacío

  //Constante para el máximo de items por articulo en el carrito
  const MAX_ITEMS_CART = 5;
  //Constante para el mínimo de items por articulo en el carrito
  const MIN_ITEMS_CART = 1;

  // useEffect se ejecuta cuando la dependencia, en este caso el carrito sufre un cambio
  // Cuando cart tiene un cambio actualiza el localStorage
  useEffect( () => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  function toastTreatment(stateToast){
    switch (stateToast) {
      case 'add':
        // toast("Wow so easy!");
        toast.success('Añadiendo articulo...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
          //hideProgressBar: true // Oculta la barra de progreso del toast
        });
        break;

      case 'addQuantity':
        toast.success('Añadiendo cantidad...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
          //hideProgressBar: true // Oculta la barra de progreso del toast
        });
        break;

      case 'remove':
        toast.warning('Borrando cantidad...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
        });
        break;

      case 'removeItem':
        toast.warning('Borrando articulo...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
        });
        break;

      case 'decreaseQuantity':
        toast.warning('Decrementando cantidad...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
        });
      break;
        
      case 'cleaningCart':
        toast.error('Vaciando carrito...!', {
          position: 'top-center',
          autoClose: 2000, // Duración en milisegundos antes de que el toast se cierre automáticamente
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
    const itemExists = cart.findIndex( guitar => guitar.id === item.id );

    if (itemExists >= 0) {

      if(cart[itemExists].quantity >= MAX_ITEMS_CART) return

      toastTreatment('addQuantity');

      const updatedCart = [...cart];
      updatedCart[itemExists].quantity++;
      setCart(updatedCart);

    }else{
      toastTreatment('add');
      item.quantity = 1;
      setCart( [...cart, item] );
    }

  }

  function removeFromCart(id) {
    toastTreatment('removeItem');
    setCart( prevCart => prevCart.filter( guitar => guitar.id !== id ) )    
  }

  function increaseQuantity(id) {
    // Se crea un duplicado de cart y luego actualizamos el state con la funcion setCart()
    const updatedCart = cart.map( item => {
      if(item.id === id && item.quantity < MAX_ITEMS_CART){
        toastTreatment('addQuantity');
        return{
          ...item,
          quantity: item.quantity + 1
        }
      }
      return item;
    })
    setCart(updatedCart);
  }

  function decreaseQuantity(id) {
    const updatedCart = cart.map( item => {
      if(item.id === id && item.quantity > MIN_ITEMS_CART){
        toastTreatment('decreaseQuantity');
        return{
          ...item,
          quantity: item.quantity - 1
        }
      }
      return item;
    })
    setCart(updatedCart);
  }

  const isEmpty = useMemo( () => cart.length === 0, [cart] );

  const cartTotal = useMemo( () => cart.reduce( (total, item) => total + (item.quantity * item.price), 0 ), [cart] );


  return{
    data,
    cart,
    removeFromCart,
    decreaseQuantity,
    increaseQuantity,
    emptyCart,
    addToCart,
    isEmpty,
    cartTotal

  }

}

