import { useState, useEffect } from 'react'

import { useCart } from './hooks/useCart';

import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Guitar from "./components/Guitar";
import Header from "./components/Header";

function App() {

  const { data,
          cart,
          removeFromCart,
          decreaseQuantity,
          increaseQuantity,
          emptyCart,
          addToCart,
          isEmpty,
          cartTotal } = useCart();

 
  return (
    <>
      <Header 
        cart={cart}
        removeFromCart={removeFromCart}
        increaseQuantity={increaseQuantity}
        decreaseQuantity={decreaseQuantity}
        emptyCart={emptyCart}
        isEmpty={isEmpty}
        cartTotal={cartTotal}
      />

      <main className="container-xl mt-5">
        <h2 className="text-center">Nuestra Colección</h2>

        <div className="row mt-5">
        <ToastContainer />
          { data.map( (guitar) => (
              
            <Guitar 
              key={guitar.id} 
              // cart={cart}
              // setCart={setCart} 
              guitar={guitar} 
              addToCart={addToCart} />

          )) }
            
        </div>
      </main>

      <footer className="bg-dark mt-5 py-5">
          <div className="container-xl">
              <p className="text-white text-center fs-4 mt-4 m-md-0">GuitarLA - Todos los derechos Reservados</p>
          </div>
      </footer>
      
    </>
  )
}

export default App
